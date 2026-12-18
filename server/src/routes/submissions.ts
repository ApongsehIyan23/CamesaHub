import { Router } from "express";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import { sql } from "../db.js";

const uploadDir = process.env.UPLOAD_DIR ?? "./uploads";

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const id = crypto.randomBytes(8).toString("hex");
    const ext = path.extname(file.originalname);
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

// POST /api/uploads — multipart file upload, returns { uploadId }
router.post("/uploads", upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "No file provided" });
    return;
  }

  const uploadId = `upl_${crypto.randomBytes(6).toString("hex")}`;
  await sql`
    INSERT INTO uploads (id, original_name, storage_key, size_bytes)
    VALUES (${uploadId}, ${file.originalname}, ${file.filename}, ${file.size})
  `;

  res.json({ uploadId });
});

// POST /api/submissions — create a pending submission
router.post("/submissions", async (req, res) => {
  const { title, type, topicId, note, replacesFileId, uploadId } = req.body;

  if (!title || !type || !topicId || !uploadId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const submittedById = "u_iyan";
  const submittedByName = "Iyan F.";

  let fromVersion: number | null = null;
  let toVersion: number | null = null;

  if (replacesFileId) {
    const fileRows = await sql`
      SELECT fv.version FROM files f
      JOIN file_versions fv ON fv.id = f.current_version_id
      WHERE f.id = ${replacesFileId}
    `;
    if (fileRows.length) {
      fromVersion = fileRows[0].version as number;
      toVersion = fromVersion + 1;
    }
  }

  const id = `sub_${crypto.randomBytes(4).toString("hex")}`;
  const rows = await sql`
    INSERT INTO submissions (id, title, type, submitted_by_id, submitted_by_name, topic_id, note, replaces_file_id, from_version, to_version, status, upload_id)
    VALUES (${id}, ${title}, ${type}, ${submittedById}, ${submittedByName}, ${topicId}, ${note ?? null}, ${replacesFileId ?? null}, ${fromVersion}, ${toVersion}, 'pending', ${uploadId})
    RETURNING id, title, type,
      submitted_by_id AS "submittedById", submitted_by_name AS "submittedByName",
      topic_id AS "topicId", note,
      replaces_file_id AS "replacesFileId",
      from_version AS "fromVersion", to_version AS "toVersion",
      status, created_at AS "createdAt"
  `;

  const submission = rows[0] as any;

  // Build location
  const locRows = await sql`
    SELECT p.name AS programme, y.number AS year, sem.number AS semester,
           sub.name AS subject, t.name AS topic
    FROM topics t
    JOIN subjects sub ON sub.id = t.subject_id
    JOIN semesters sem ON sem.id = sub.semester_id
    JOIN years y ON y.id = sem.year_id
    JOIN programmes p ON p.id = y.programme_id
    WHERE t.id = ${topicId}
  `;

  res.json({ ...submission, location: locRows[0] ?? {} });
});

export default router;
