import { Router } from "express";
import multer from "multer";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { sql } from "./_db.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

router.post("/uploads", upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) { res.status(400).json({ error: "No file provided" }); return; }
  const uploadId = `upl_${crypto.randomBytes(6).toString("hex")}`;
  const blobPath = `uploads/${uploadId}_${file.originalname}`;
  const blob = await put(blobPath, file.buffer, { access: "public", contentType: file.mimetype });
  await sql`
    INSERT INTO uploads (id, original_name, storage_key, size_bytes)
    VALUES (${uploadId}, ${file.originalname}, ${blob.url}, ${file.size})
  `;
  res.json({ uploadId });
});

router.post("/submissions", async (req, res) => {
  const { title, type, topicId, note, replacesFileId, uploadId } = req.body;
  if (!title || !type || !topicId || !uploadId) {
    res.status(400).json({ error: "Missing required fields" }); return;
  }
  const submittedById = "u_iyan";
  const submittedByName = "Iyan F.";
  let fromVersion: number | null = null;
  let toVersion: number | null = null;
  if (replacesFileId) {
    const fileRows = await sql`
      SELECT fv.version FROM files f JOIN file_versions fv ON fv.id = f.current_version_id
      WHERE f.id = ${replacesFileId}
    `;
    if (fileRows.length) { fromVersion = fileRows[0].version as number; toVersion = fromVersion + 1; }
  }
  const id = `sub_${crypto.randomBytes(4).toString("hex")}`;
  const rows = await sql`
    INSERT INTO submissions (id, title, type, submitted_by_id, submitted_by_name, topic_id, note,
      replaces_file_id, from_version, to_version, status, upload_id)
    VALUES (${id}, ${title}, ${type}, ${submittedById}, ${submittedByName}, ${topicId},
      ${note ?? null}, ${replacesFileId ?? null}, ${fromVersion}, ${toVersion}, 'pending', ${uploadId})
    RETURNING id, title, type, submitted_by_id AS "submittedById", submitted_by_name AS "submittedByName",
      topic_id AS "topicId", note, replaces_file_id AS "replacesFileId",
      from_version AS "fromVersion", to_version AS "toVersion", status, created_at AS "createdAt"
  `;
  const locRows = await sql`
    SELECT p.name AS programme, y.number AS year, sem.number AS semester, sub.name AS subject, t.name AS topic
    FROM topics t JOIN subjects sub ON sub.id = t.subject_id JOIN semesters sem ON sem.id = sub.semester_id
    JOIN years y ON y.id = sem.year_id JOIN programmes p ON p.id = y.programme_id
    WHERE t.id = ${topicId}
  `;
  res.json({ ...rows[0], location: locRows[0] ?? {} });
});

export default router;
