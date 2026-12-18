import { Router } from "express";
import crypto from "crypto";
import { sql } from "../db.js";
import { requireAdmin } from "../middleware/auth.js";
import { getLocationForTopic } from "../lib/location.js";

const router = Router();

router.use(requireAdmin);

// GET /api/admin/stats
router.get("/stats", async (_req, res) => {
  const [pendingRows, fileRows, termRows] = await Promise.all([
    sql`SELECT count(*)::int AS count FROM submissions WHERE status = 'pending'`,
    sql`SELECT count(*)::int AS count FROM files WHERE deleted_at IS NULL`,
    sql`SELECT count(*)::int AS count FROM files
        WHERE deleted_at IS NULL
        AND created_at >= date_trunc('year', now())`,
  ]);
  res.json({
    pending: pendingRows[0].count,
    files: fileRows[0].count,
    addedThisTerm: termRows[0].count,
  });
});

// GET /api/admin/submissions?status=pending
router.get("/submissions", async (req, res) => {
  const status = (req.query.status as string) ?? "pending";
  const rows = await sql`
    SELECT s.id, s.title, s.type,
      s.submitted_by_id AS "submittedById",
      s.submitted_by_name AS "submittedByName",
      s.topic_id AS "topicId",
      s.note,
      s.replaces_file_id AS "replacesFileId",
      s.from_version AS "fromVersion",
      s.to_version AS "toVersion",
      s.status,
      s.created_at AS "createdAt"
    FROM submissions s
    WHERE s.status = ${status}
    ORDER BY s.created_at DESC
  `;

  const items = await Promise.all(
    rows.map(async (row: any) => {
      const location = await getLocationForTopic(row.topicId);
      return { ...row, location };
    }),
  );

  res.json(items);
});

async function buildResourceFile(fileId: string) {
  const rows = await sql`
    SELECT f.id, f.topic_id AS "topicId", f.title, f.type,
      (SELECT fv.version FROM file_versions fv WHERE fv.id = f.current_version_id) AS "currentVersion",
      f.uploader_name AS "uploaderName",
      f.created_at AS "createdAt", f.updated_at AS "updatedAt",
      f.pages, f.size_bytes::int AS "sizeBytes"
    FROM files f
    WHERE f.id = ${fileId} AND f.deleted_at IS NULL
  `;
  if (!rows.length) return null;
  const file = rows[0] as any;
  const versions = await sql`
    SELECT id, version, uploader_id AS "uploaderId",
           uploader_name AS "uploaderName",
           created_at AS "createdAt", note,
           size_bytes::int AS "sizeBytes", storage_key AS url
    FROM file_versions WHERE file_id = ${fileId}
    ORDER BY version DESC
  `;
  const location = await getLocationForTopic(file.topicId);
  return { ...file, versions, location };
}

// POST /api/admin/submissions/:id/approve
router.post("/submissions/:id/approve", async (req, res) => {
  const { id } = req.params;

  const subRows = await sql`
    SELECT * FROM submissions WHERE id = ${id} AND status = 'pending'
  `;
  if (!subRows.length) {
    res.status(404).json({ error: "Submission not found or already processed" });
    return;
  }

  const sub = subRows[0] as any;
  let fileId: string;

  if (sub.replaces_file_id) {
    // New version on existing file
    fileId = sub.replaces_file_id;
    const currentRows = await sql`
      SELECT fv.version, fv.size_bytes FROM files f
      JOIN file_versions fv ON fv.id = f.current_version_id
      WHERE f.id = ${fileId}
    `;
    const nextVersion = currentRows.length ? (currentRows[0].version as number) + 1 : 1;

    const uploadRows = await sql`
      SELECT storage_key, size_bytes FROM uploads WHERE id = ${sub.upload_id}
    `;
    const upload = uploadRows[0] as any;

    const versionId = `v_${crypto.randomBytes(6).toString("hex")}`;
    await sql`
      INSERT INTO file_versions (id, file_id, version, uploader_id, uploader_name, note, size_bytes, storage_key)
      VALUES (${versionId}, ${fileId}, ${nextVersion}, ${sub.submitted_by_id}, ${sub.submitted_by_name}, ${sub.note ?? null}, ${upload?.size_bytes ?? 0}, ${upload?.storage_key ?? ''})
    `;
    await sql`
      UPDATE files SET current_version_id = ${versionId},
        updated_at = now(),
        size_bytes = ${upload?.size_bytes ?? 0}
      WHERE id = ${fileId}
    `;
  } else {
    // Brand new file
    fileId = `file_${crypto.randomBytes(6).toString("hex")}`;
    const uploadRows = await sql`
      SELECT storage_key, size_bytes FROM uploads WHERE id = ${sub.upload_id}
    `;
    const upload = uploadRows[0] as any;

    const versionId = `v_${crypto.randomBytes(6).toString("hex")}`;
    await sql`
      INSERT INTO files (id, topic_id, title, type, current_version_id, uploader_name, size_bytes)
      VALUES (${fileId}, ${sub.topic_id}, ${sub.title}, ${sub.type}, ${versionId}, ${sub.submitted_by_name}, ${upload?.size_bytes ?? 0})
    `;
    await sql`
      INSERT INTO file_versions (id, file_id, version, uploader_id, uploader_name, note, size_bytes, storage_key)
      VALUES (${versionId}, ${fileId}, 1, ${sub.submitted_by_id}, ${sub.submitted_by_name}, ${sub.note ?? null}, ${upload?.size_bytes ?? 0}, ${upload?.storage_key ?? ''})
    `;
  }

  await sql`UPDATE submissions SET status = 'approved' WHERE id = ${id}`;

  // Update topic updated_at
  await sql`UPDATE topics SET updated_at = now() WHERE id = ${sub.topic_id}`;

  res.json({ ok: true, fileId });
});

// POST /api/admin/submissions/:id/reject
router.post("/submissions/:id/reject", async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body ?? {};

  const result = await sql`
    UPDATE submissions SET status = 'rejected'
    WHERE id = ${id} AND status = 'pending'
    RETURNING id
  `;
  if (!result.length) {
    res.status(404).json({ error: "Submission not found or already processed" });
    return;
  }

  res.json({ ok: true });
});

// POST /api/admin/files — direct admin upload
router.post("/files", async (req, res) => {
  const { uploadId, title, type, topicId } = req.body;
  if (!uploadId || !title || !type || !topicId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const uploadRows = await sql`
    SELECT storage_key, size_bytes FROM uploads WHERE id = ${uploadId}
  `;
  if (!uploadRows.length) {
    res.status(400).json({ error: "Upload not found" });
    return;
  }
  const upload = uploadRows[0] as any;

  const fileId = `file_${crypto.randomBytes(6).toString("hex")}`;
  const versionId = `v_${crypto.randomBytes(6).toString("hex")}`;
  const user = (req as any).user;

  const userRows = await sql`SELECT name FROM users WHERE id = ${user.userId}`;
  const uploaderName = userRows[0]?.name ?? "Admin";

  await sql`
    INSERT INTO files (id, topic_id, title, type, current_version_id, uploader_name, size_bytes)
    VALUES (${fileId}, ${topicId}, ${title}, ${type}, ${versionId}, ${uploaderName}, ${upload.size_bytes})
  `;
  await sql`
    INSERT INTO file_versions (id, file_id, version, uploader_id, uploader_name, size_bytes, storage_key)
    VALUES (${versionId}, ${fileId}, 1, ${user.userId}, ${uploaderName}, ${upload.size_bytes}, ${upload.storage_key})
  `;

  await sql`UPDATE topics SET updated_at = now() WHERE id = ${topicId}`;

  const result = await buildResourceFile(fileId);
  res.json(result);
});

// POST /api/admin/files/:id/versions — add a new version to existing file
router.post("/files/:id/versions", async (req, res) => {
  const { id } = req.params;
  const { uploadId, note } = req.body;

  if (!uploadId) {
    res.status(400).json({ error: "uploadId required" });
    return;
  }

  const uploadRows = await sql`
    SELECT storage_key, size_bytes FROM uploads WHERE id = ${uploadId}
  `;
  if (!uploadRows.length) {
    res.status(400).json({ error: "Upload not found" });
    return;
  }
  const upload = uploadRows[0] as any;

  const currentRows = await sql`
    SELECT fv.version FROM files f
    JOIN file_versions fv ON fv.id = f.current_version_id
    WHERE f.id = ${id} AND f.deleted_at IS NULL
  `;
  if (!currentRows.length) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  const nextVersion = (currentRows[0].version as number) + 1;
  const versionId = `v_${crypto.randomBytes(6).toString("hex")}`;
  const user = (req as any).user;
  const userRows = await sql`SELECT name FROM users WHERE id = ${user.userId}`;
  const uploaderName = userRows[0]?.name ?? "Admin";

  await sql`
    INSERT INTO file_versions (id, file_id, version, uploader_id, uploader_name, note, size_bytes, storage_key)
    VALUES (${versionId}, ${id}, ${nextVersion}, ${user.userId}, ${uploaderName}, ${note ?? null}, ${upload.size_bytes}, ${upload.storage_key})
  `;
  await sql`
    UPDATE files SET current_version_id = ${versionId}, updated_at = now(), size_bytes = ${upload.size_bytes}
    WHERE id = ${id}
  `;

  const fileRows = await sql`SELECT topic_id FROM files WHERE id = ${id}`;
  if (fileRows.length) {
    await sql`UPDATE topics SET updated_at = now() WHERE id = ${fileRows[0].topic_id}`;
  }

  const result = await buildResourceFile(id);
  res.json(result);
});

// DELETE /api/admin/files/:id — soft delete
router.delete("/files/:id", async (req, res) => {
  const { id } = req.params;
  const result = await sql`
    UPDATE files SET deleted_at = now()
    WHERE id = ${id} AND deleted_at IS NULL
    RETURNING id
  `;
  if (!result.length) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.json({ ok: true });
});

export default router;
