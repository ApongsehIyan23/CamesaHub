import { sql } from "./db.js";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database…");

  const adminHash = await bcrypt.hash("admin123", 10);
  const userHash = await bcrypt.hash("password", 10);

  // Users
  await sql`
    INSERT INTO users (id, name, email, password_hash, role, term) VALUES
      ('u_mbah',  'Dr. Mbah',  'vp.academics@camesa.org', ${adminHash}, 'admin',   '2026'),
      ('u_iyan',  'Iyan F.',   'iyan@camesa.org',         ${userHash},  'senior',  NULL),
      ('u_awa',   'Awa N.',    'awa@camesa.org',          ${userHash},  'senior',  NULL),
      ('u_grace', 'Grace K.',  'grace@camesa.org',        ${userHash},  'senior',  NULL),
      ('u_paul',  'Paul T.',   'paul@camesa.org',         ${userHash},  'student', NULL),
      ('u_jean',  'Jean P.',   'jean@camesa.org',         ${userHash},  'senior',  NULL)
    ON CONFLICT (id) DO NOTHING
  `;

  // Programmes
  await sql`
    INSERT INTO programmes (id, name, slug, years, color) VALUES
      ('prog_gm', 'General Medicine',  'general-medicine', 6, 'blue'),
      ('prog_dm', 'Dental Medicine',   'dental-medicine',  5, 'teal'),
      ('prog_ph', 'Pharmacy',          'pharmacy',         5, 'violet'),
      ('prog_nu', 'Nursing',           'nursing',          4, 'pink')
    ON CONFLICT (id) DO NOTHING
  `;

  // Years (General Medicine has 6 years)
  await sql`
    INSERT INTO years (id, programme_id, number) VALUES
      ('yr_gm_1', 'prog_gm', 1), ('yr_gm_2', 'prog_gm', 2),
      ('yr_gm_3', 'prog_gm', 3), ('yr_gm_4', 'prog_gm', 4),
      ('yr_gm_5', 'prog_gm', 5), ('yr_gm_6', 'prog_gm', 6),
      ('yr_dm_1', 'prog_dm', 1), ('yr_dm_2', 'prog_dm', 2),
      ('yr_dm_3', 'prog_dm', 3), ('yr_dm_4', 'prog_dm', 4),
      ('yr_dm_5', 'prog_dm', 5),
      ('yr_ph_1', 'prog_ph', 1), ('yr_ph_2', 'prog_ph', 2),
      ('yr_ph_3', 'prog_ph', 3), ('yr_ph_4', 'prog_ph', 4),
      ('yr_ph_5', 'prog_ph', 5),
      ('yr_nu_1', 'prog_nu', 1), ('yr_nu_2', 'prog_nu', 2),
      ('yr_nu_3', 'prog_nu', 3), ('yr_nu_4', 'prog_nu', 4)
    ON CONFLICT (id) DO NOTHING
  `;

  // Semesters (2 per year — only filling GM Year 2 fully for demo)
  await sql`
    INSERT INTO semesters (id, year_id, number) VALUES
      ('sem_gm_y2_s1', 'yr_gm_2', 1),
      ('sem_gm_y2_s2', 'yr_gm_2', 2)
    ON CONFLICT (id) DO NOTHING
  `;

  // Subjects (GM > Year 2 > Semester 1)
  await sql`
    INSERT INTO subjects (id, semester_id, name, slug, color) VALUES
      ('subj_anat',    'sem_gm_y2_s1', 'Anatomy',            'anatomy',            'blue'),
      ('subj_physio',  'sem_gm_y2_s1', 'Physiology',         'physiology',         'teal'),
      ('subj_biochem', 'sem_gm_y2_s1', 'Biochemistry',       'biochemistry',       'violet'),
      ('subj_histo',   'sem_gm_y2_s1', 'Histology',          'histology',          'pink'),
      ('subj_embryo',  'sem_gm_y2_s1', 'Embryology',         'embryology',         'amber'),
      ('subj_comm',    'sem_gm_y2_s1', 'Community Medicine',  'community-medicine', 'green')
    ON CONFLICT (id) DO NOTHING
  `;

  // Topics (Anatomy)
  await sql`
    INSERT INTO topics (id, subject_id, name, slug, updated_at) VALUES
      ('top_thorax',      'subj_anat', 'Thorax',      'thorax',      '2026-12-12'),
      ('top_upperlimb',   'subj_anat', 'Upper Limb',  'upper-limb',  '2026-12-05'),
      ('top_headneck',    'subj_anat', 'Head & Neck', 'head-neck',   '2026-11-28'),
      ('top_abdomen',     'subj_anat', 'Abdomen',     'abdomen',     '2026-11-20'),
      ('top_pericardium', 'subj_anat', 'Pericardium', 'pericardium', '2026-10-01')
    ON CONFLICT (id) DO NOTHING
  `;

  // A topic for the physiology submission
  await sql`
    INSERT INTO topics (id, subject_id, name, slug, updated_at) VALUES
      ('top_kidney', 'subj_physio', 'Kidney', 'kidney', '2026-12-14')
    ON CONFLICT (id) DO NOTHING
  `;

  // Files
  await sql`
    INSERT INTO files (id, topic_id, title, type, current_version_id, uploader_name, created_at, updated_at, pages, size_bytes) VALUES
      ('file_thorax_walk',  'top_thorax', 'Thorax — Lecture Walkthrough',       'pdf',      'v_tw_3',  'Dr. Mbah',  '2026-09-15', '2026-12-12', 14, 4404019),
      ('file_mediastinum',  'top_thorax', 'Mediastinum — Tutorial Notes',       'notes',    'v_md_2',  'Awa N.',    '2026-10-02', '2026-11-20', 6,  1205300),
      ('file_heart_borders','top_thorax', 'Heart Borders & Surface Anatomy',    'pdf',      'v_hb_1',  'Paul T.',   '2026-11-02', '2026-11-02', 9,  2800000),
      ('file_pleural_sim',  'top_thorax', 'Pleural Effusion — Case Simulation', 'case_sim', 'v_ps_1',  'Jean P.',   '2026-10-18', '2026-10-18', NULL, 540000),
      ('file_thoracic_wall','top_thorax', 'Thoracic Wall — Summary Sheet',      'notes',    'v_tw2_4', 'Grace K.',  '2026-05-10', '2026-10-05', 2,  420000),
      ('file_lungs',        'top_thorax', 'Lungs & Bronchial Tree',             'pdf',      'v_lg_2',  'Dr. Mbah',  '2026-06-01', '2026-09-28', 11, 3100000)
    ON CONFLICT (id) DO NOTHING
  `;

  // File versions
  await sql`
    INSERT INTO file_versions (id, file_id, version, uploader_id, uploader_name, created_at, note, size_bytes, storage_key) VALUES
      ('v_tw_3',  'file_thorax_walk',  3, 'u_mbah',  'Dr. Mbah',  '2026-12-12', 'Added ECG correlation',  4404019, '/storage/thorax-walkthrough-v3.pdf'),
      ('v_tw_2',  'file_thorax_walk',  2, 'u_grace', 'Grace K.',  '2026-11-03', NULL,                     4101220, '/storage/thorax-walkthrough-v2.pdf'),
      ('v_tw_1',  'file_thorax_walk',  1, 'u_awa',   'Awa N.',    '2026-09-15', NULL,                     3904110, '/storage/thorax-walkthrough-v1.pdf'),
      ('v_md_2',  'file_mediastinum',  2, 'u_awa',   'Awa N.',    '2026-11-20', NULL,                     1205300, '/storage/mediastinum-v2.pdf'),
      ('v_md_1',  'file_mediastinum',  1, 'u_awa',   'Awa N.',    '2026-10-02', NULL,                     1102000, '/storage/mediastinum-v1.pdf'),
      ('v_hb_1',  'file_heart_borders',1, 'u_paul',  'Paul T.',   '2026-11-02', NULL,                     2800000, '/storage/heart-borders-v1.pdf'),
      ('v_ps_1',  'file_pleural_sim',  1, 'u_jean',  'Jean P.',   '2026-10-18', NULL,                     540000,  '/storage/pleural-sim-v1.pdf'),
      ('v_tw2_4', 'file_thoracic_wall',4, 'u_grace', 'Grace K.',  '2026-10-05', NULL,                     420000,  '/storage/thoracic-wall-v4.pdf'),
      ('v_lg_2',  'file_lungs',        2, 'u_mbah',  'Dr. Mbah',  '2026-09-28', NULL,                     3100000, '/storage/lungs-v2.pdf')
    ON CONFLICT (id) DO NOTHING
  `;

  // Submissions
  await sql`
    INSERT INTO submissions (id, title, type, submitted_by_id, submitted_by_name, topic_id, note, replaces_file_id, from_version, to_version, status, created_at) VALUES
      ('sub_1', 'Mediastinum — Tutorial Notes',         'notes',    'u_awa',  'Awa N.',  'top_thorax',    'Redrew the great vessels diagram and fixed the labels.', 'file_mediastinum', 2, 3, 'pending', '2026-12-16'),
      ('sub_2', 'Renal Physiology — Case Simulation',   'case_sim', 'u_jean', 'Jean P.', 'top_kidney',    'Brand new case with three escalating scenarios.',         NULL,               NULL, NULL, 'pending', '2026-12-14'),
      ('sub_3', 'Brachial Plexus — Summary',            'pdf',      'u_paul', 'Paul T.', 'top_upperlimb', 'One-page revision sheet.',                                NULL,               NULL, NULL, 'pending', '2026-12-13')
    ON CONFLICT (id) DO NOTHING
  `;

  console.log("Seed data inserted.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
