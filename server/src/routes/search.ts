import { Router } from "express";
import { sql } from "../db.js";
import { getLocationForTopic } from "../lib/location.js";

const router = Router();

// GET /api/search?q=&programmeId=&year=&subjectId=&type=&page=&pageSize=
router.get("/search", async (req, res) => {
  const q = ((req.query.q as string) ?? "").trim().toLowerCase();
  const programmeId = req.query.programmeId as string | undefined;
  const year = req.query.year ? parseInt(req.query.year as string) : undefined;
  const subjectId = req.query.subjectId as string | undefined;
  const type = req.query.type as string | undefined;
  const page = Math.max(parseInt(req.query.page as string) || 1, 1);
  const pageSize = Math.min(parseInt(req.query.pageSize as string) || 20, 50);

  const offset = (page - 1) * pageSize;

  const rows = await sql`
    SELECT f.id, f.topic_id AS "topicId", f.title, f.type,
      (SELECT fv.version FROM file_versions fv WHERE fv.id = f.current_version_id) AS "currentVersion",
      f.uploader_name AS "uploaderName",
      f.created_at AS "createdAt", f.updated_at AS "updatedAt",
      f.pages, f.size_bytes::int AS "sizeBytes",
      count(*) OVER() AS "totalCount"
    FROM files f
    JOIN topics t ON t.id = f.topic_id
    JOIN subjects sub ON sub.id = t.subject_id
    JOIN semesters sem ON sem.id = sub.semester_id
    JOIN years y ON y.id = sem.year_id
    WHERE f.deleted_at IS NULL
      AND (${q} = '' OR
           lower(f.title) LIKE '%' || ${q} || '%' OR
           lower(t.name) LIKE '%' || ${q} || '%' OR
           lower(sub.name) LIKE '%' || ${q} || '%')
      AND (${programmeId ?? null}::text IS NULL OR y.programme_id = ${programmeId ?? null})
      AND (${year ?? null}::int IS NULL OR y.number = ${year ?? null})
      AND (${subjectId ?? null}::text IS NULL OR sub.id = ${subjectId ?? null})
      AND (${type ?? null}::text IS NULL OR f.type = ${type ?? null})
    ORDER BY f.updated_at DESC
    LIMIT ${pageSize} OFFSET ${offset}
  `;

  const total = rows.length > 0 ? parseInt(rows[0].totalCount as string) : 0;

  const items = await Promise.all(
    rows.map(async (row) => {
      const { totalCount, ...fileRow } = row as any;
      const versions = await sql`
        SELECT id, version, uploader_id AS "uploaderId",
               uploader_name AS "uploaderName",
               created_at AS "createdAt", note,
               size_bytes::int AS "sizeBytes", storage_key AS url
        FROM file_versions
        WHERE file_id = ${fileRow.id}
        ORDER BY version DESC
      `;
      const location = await getLocationForTopic(fileRow.topicId);
      return { file: { ...fileRow, versions, location } };
    }),
  );

  res.json({ items, total, page, pageSize });
});

export default router;
