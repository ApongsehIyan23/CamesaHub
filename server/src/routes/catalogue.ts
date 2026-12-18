import { Router } from "express";
import { sql } from "../db.js";
import { getLocationForTopic } from "../lib/location.js";

const router = Router();

// GET /api/programmes
router.get("/programmes", async (_req, res) => {
  const rows = await sql`
    SELECT p.id, p.name, p.slug, p.years, p.color,
      (SELECT count(*)::int FROM files f
       JOIN topics t ON t.id = f.topic_id
       JOIN subjects s ON s.id = t.subject_id
       JOIN semesters sem ON sem.id = s.semester_id
       JOIN years y ON y.id = sem.year_id
       WHERE y.programme_id = p.id AND f.deleted_at IS NULL
      ) AS "fileCount"
    FROM programmes p
    ORDER BY p.name
  `;
  res.json(rows);
});

// GET /api/semesters/:semesterId/subjects
router.get("/semesters/:semesterId/subjects", async (req, res) => {
  const { semesterId } = req.params;
  const rows = await sql`
    SELECT s.id, s.semester_id AS "semesterId", s.name, s.slug, s.color,
      (SELECT count(*)::int FROM topics t WHERE t.subject_id = s.id) AS "topicCount",
      (SELECT count(*)::int FROM files f
       JOIN topics t ON t.id = f.topic_id
       WHERE t.subject_id = s.id AND f.deleted_at IS NULL
      ) AS "fileCount"
    FROM subjects s
    WHERE s.semester_id = ${semesterId}
    ORDER BY s.name
  `;
  res.json(rows);
});

// GET /api/subjects/:subjectId
router.get("/subjects/:subjectId", async (req, res) => {
  const { subjectId } = req.params;
  const rows = await sql`
    SELECT s.id, s.semester_id AS "semesterId", s.name, s.slug, s.color,
      (SELECT count(*)::int FROM topics t WHERE t.subject_id = s.id) AS "topicCount",
      (SELECT count(*)::int FROM files f
       JOIN topics t ON t.id = f.topic_id
       WHERE t.subject_id = s.id AND f.deleted_at IS NULL
      ) AS "fileCount"
    FROM subjects s
    WHERE s.id = ${subjectId}
  `;
  if (!rows.length) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }
  res.json(rows[0]);
});

// GET /api/subjects/:subjectId/topics
router.get("/subjects/:subjectId/topics", async (req, res) => {
  const { subjectId } = req.params;
  const rows = await sql`
    SELECT t.id, t.subject_id AS "subjectId", t.name, t.slug,
      t.updated_at AS "updatedAt",
      (SELECT count(*)::int FROM files f
       WHERE f.topic_id = t.id AND f.deleted_at IS NULL
      ) AS "fileCount"
    FROM topics t
    WHERE t.subject_id = ${subjectId}
    ORDER BY t.updated_at DESC
  `;
  res.json(rows);
});

// GET /api/topics/:topicId
router.get("/topics/:topicId", async (req, res) => {
  const { topicId } = req.params;
  const rows = await sql`
    SELECT t.id, t.subject_id AS "subjectId", t.name, t.slug,
      t.updated_at AS "updatedAt",
      (SELECT count(*)::int FROM files f
       WHERE f.topic_id = t.id AND f.deleted_at IS NULL
      ) AS "fileCount"
    FROM topics t
    WHERE t.id = ${topicId}
  `;
  if (!rows.length) {
    res.status(404).json({ error: "Topic not found" });
    return;
  }
  res.json(rows[0]);
});

async function buildResourceFile(row: any) {
  const versions = await sql`
    SELECT id, version, uploader_id AS "uploaderId",
           uploader_name AS "uploaderName",
           created_at AS "createdAt", note,
           size_bytes::int AS "sizeBytes", storage_key AS url
    FROM file_versions
    WHERE file_id = ${row.id}
    ORDER BY version DESC
  `;
  const location = await getLocationForTopic(row.topicId);
  return {
    ...row,
    versions,
    location,
  };
}

// GET /api/topics/:topicId/files
router.get("/topics/:topicId/files", async (req, res) => {
  const { topicId } = req.params;
  const rows = await sql`
    SELECT f.id, f.topic_id AS "topicId", f.title, f.type,
      (SELECT fv.version FROM file_versions fv WHERE fv.id = f.current_version_id) AS "currentVersion",
      f.uploader_name AS "uploaderName",
      f.created_at AS "createdAt", f.updated_at AS "updatedAt",
      f.pages, f.size_bytes::int AS "sizeBytes"
    FROM files f
    WHERE f.topic_id = ${topicId} AND f.deleted_at IS NULL
    ORDER BY f.updated_at DESC
  `;
  const result = await Promise.all(rows.map(buildResourceFile));
  res.json(result);
});

// GET /api/files/recent?limit=
router.get("/files/recent", async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit as string) || 5, 20);
  const rows = await sql`
    SELECT f.id, f.topic_id AS "topicId", f.title, f.type,
      (SELECT fv.version FROM file_versions fv WHERE fv.id = f.current_version_id) AS "currentVersion",
      f.uploader_name AS "uploaderName",
      f.created_at AS "createdAt", f.updated_at AS "updatedAt",
      f.pages, f.size_bytes::int AS "sizeBytes"
    FROM files f
    WHERE f.deleted_at IS NULL
    ORDER BY f.updated_at DESC
    LIMIT ${limit}
  `;
  const result = await Promise.all(rows.map(buildResourceFile));
  res.json(result);
});

// GET /api/files/:fileId
router.get("/files/:fileId", async (req, res) => {
  const { fileId } = req.params;
  const rows = await sql`
    SELECT f.id, f.topic_id AS "topicId", f.title, f.type,
      (SELECT fv.version FROM file_versions fv WHERE fv.id = f.current_version_id) AS "currentVersion",
      f.uploader_name AS "uploaderName",
      f.created_at AS "createdAt", f.updated_at AS "updatedAt",
      f.pages, f.size_bytes::int AS "sizeBytes"
    FROM files f
    WHERE f.id = ${fileId} AND f.deleted_at IS NULL
  `;
  if (!rows.length) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  const result = await buildResourceFile(rows[0]);
  res.json(result);
});

// GET /api/files/:fileId/download
router.get("/files/:fileId/download", async (req, res) => {
  const { fileId } = req.params;
  const rows = await sql`
    SELECT fv.storage_key AS url
    FROM files f
    JOIN file_versions fv ON fv.id = f.current_version_id
    WHERE f.id = ${fileId} AND f.deleted_at IS NULL
  `;
  if (!rows.length) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.json({ url: rows[0].url });
});

export default router;
