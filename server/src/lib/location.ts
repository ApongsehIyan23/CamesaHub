import { sql } from "../db.js";

export interface FileLocation {
  programme: string;
  year: number;
  semester: number;
  subject: string;
  topic: string;
}

export async function getLocationForTopic(
  topicId: string,
): Promise<FileLocation> {
  const rows = await sql`
    SELECT
      p.name  AS programme,
      y.number AS year,
      sem.number AS semester,
      sub.name AS subject,
      t.name   AS topic
    FROM topics t
    JOIN subjects sub ON sub.id = t.subject_id
    JOIN semesters sem ON sem.id = sub.semester_id
    JOIN years y ON y.id = sem.year_id
    JOIN programmes p ON p.id = y.programme_id
    WHERE t.id = ${topicId}
  `;
  if (!rows.length) {
    return { programme: "", year: 0, semester: 0, subject: "", topic: "" };
  }
  return rows[0] as FileLocation;
}
