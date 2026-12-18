import { sql } from "./db.js";

async function migrate() {
  console.log("Running migrations…");

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL CHECK (role IN ('student','senior','admin')),
      term          TEXT
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS programmes (
      id    TEXT PRIMARY KEY,
      name  TEXT NOT NULL,
      slug  TEXT UNIQUE NOT NULL,
      years INT NOT NULL,
      color TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS years (
      id            TEXT PRIMARY KEY,
      programme_id  TEXT NOT NULL REFERENCES programmes(id),
      number        INT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS semesters (
      id       TEXT PRIMARY KEY,
      year_id  TEXT NOT NULL REFERENCES years(id),
      number   INT NOT NULL CHECK (number IN (1, 2))
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS subjects (
      id          TEXT PRIMARY KEY,
      semester_id TEXT NOT NULL REFERENCES semesters(id),
      name        TEXT NOT NULL,
      slug        TEXT NOT NULL,
      color       TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS topics (
      id          TEXT PRIMARY KEY,
      subject_id  TEXT NOT NULL REFERENCES subjects(id),
      name        TEXT NOT NULL,
      slug        TEXT NOT NULL,
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS files (
      id                  TEXT PRIMARY KEY,
      topic_id            TEXT NOT NULL REFERENCES topics(id),
      title               TEXT NOT NULL,
      type                TEXT NOT NULL CHECK (type IN ('pdf','notes','case_sim')),
      current_version_id  TEXT,
      uploader_name       TEXT NOT NULL,
      created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
      pages               INT,
      size_bytes          BIGINT NOT NULL,
      deleted_at          TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS file_versions (
      id            TEXT PRIMARY KEY,
      file_id       TEXT NOT NULL REFERENCES files(id),
      version       INT NOT NULL,
      uploader_id   TEXT REFERENCES users(id),
      uploader_name TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
      note          TEXT,
      size_bytes    BIGINT NOT NULL,
      storage_key   TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS uploads (
      id            TEXT PRIMARY KEY,
      original_name TEXT,
      storage_key   TEXT NOT NULL,
      size_bytes    BIGINT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id                TEXT PRIMARY KEY,
      title             TEXT NOT NULL,
      type              TEXT NOT NULL CHECK (type IN ('pdf','notes','case_sim')),
      submitted_by_id   TEXT REFERENCES users(id),
      submitted_by_name TEXT NOT NULL,
      topic_id          TEXT NOT NULL REFERENCES topics(id),
      note              TEXT,
      replaces_file_id  TEXT REFERENCES files(id),
      from_version      INT,
      to_version        INT,
      status            TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','approved','rejected')),
      upload_id         TEXT REFERENCES uploads(id),
      created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  console.log("All tables created.");
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
