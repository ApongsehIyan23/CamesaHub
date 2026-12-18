import type {
  Programme,
  Subject,
  Topic,
  ResourceFile,
  Submission,
  User,
} from "@/types";

/* ---------------------------------------------------------------------------
   Mock data. Replace the api layer (src/lib/api.ts) with real fetch calls and
   this file can be deleted. Shapes match the domain types exactly.
--------------------------------------------------------------------------- */

export const currentStudent: User = {
  id: "u_iyan",
  name: "Iyan F.",
  email: "iyan@camesa.org",
  role: "senior",
};

export const vpAdmin: User = {
  id: "u_mbah",
  name: "Dr. Mbah",
  email: "vp.academics@camesa.org",
  role: "admin",
  term: "2026",
};

export const programmes: Programme[] = [
  { id: "prog_gm", name: "General Medicine", slug: "general-medicine", years: 6, fileCount: 240, color: "blue" },
  { id: "prog_dm", name: "Dental Medicine", slug: "dental-medicine", years: 5, fileCount: 128, color: "teal" },
  { id: "prog_ph", name: "Pharmacy", slug: "pharmacy", years: 5, fileCount: 96, color: "violet" },
  { id: "prog_nu", name: "Nursing", slug: "nursing", years: 4, fileCount: 74, color: "pink" },
];

// Subjects shown for General Medicine > Year 2 > Semester 1 (semester id "sem_gm_y2_s1").
export const subjects: Subject[] = [
  { id: "subj_anat", semesterId: "sem_gm_y2_s1", name: "Anatomy", slug: "anatomy", topicCount: 12, fileCount: 64, color: "blue" },
  { id: "subj_physio", semesterId: "sem_gm_y2_s1", name: "Physiology", slug: "physiology", topicCount: 9, fileCount: 41, color: "teal" },
  { id: "subj_biochem", semesterId: "sem_gm_y2_s1", name: "Biochemistry", slug: "biochemistry", topicCount: 7, fileCount: 33, color: "violet" },
  { id: "subj_histo", semesterId: "sem_gm_y2_s1", name: "Histology", slug: "histology", topicCount: 5, fileCount: 22, color: "pink" },
  { id: "subj_embryo", semesterId: "sem_gm_y2_s1", name: "Embryology", slug: "embryology", topicCount: 4, fileCount: 16, color: "amber" },
  { id: "subj_comm", semesterId: "sem_gm_y2_s1", name: "Community Medicine", slug: "community-medicine", topicCount: 6, fileCount: 19, color: "green" },
];

// Topics for Anatomy.
export const topics: Topic[] = [
  { id: "top_thorax", subjectId: "subj_anat", name: "Thorax", slug: "thorax", fileCount: 6, updatedAt: "2026-12-12" },
  { id: "top_upperlimb", subjectId: "subj_anat", name: "Upper Limb", slug: "upper-limb", fileCount: 8, updatedAt: "2026-12-05" },
  { id: "top_headneck", subjectId: "subj_anat", name: "Head & Neck", slug: "head-neck", fileCount: 7, updatedAt: "2026-11-28" },
  { id: "top_abdomen", subjectId: "subj_anat", name: "Abdomen", slug: "abdomen", fileCount: 9, updatedAt: "2026-11-20" },
  { id: "top_pericardium", subjectId: "subj_anat", name: "Pericardium", slug: "pericardium", fileCount: 0, updatedAt: "2026-10-01" },
];

const thoraxLocation = {
  programme: "General Medicine",
  year: 2,
  semester: 1,
  subject: "Anatomy",
  topic: "Thorax",
};

export const files: ResourceFile[] = [
  {
    id: "file_thorax_walk",
    topicId: "top_thorax",
    title: "Thorax — Lecture Walkthrough",
    type: "pdf",
    currentVersion: 3,
    uploaderName: "Dr. Mbah",
    createdAt: "2026-09-15",
    updatedAt: "2026-12-12",
    pages: 14,
    sizeBytes: 4_404_019,
    location: thoraxLocation,
    versions: [
      { id: "v_tw_3", version: 3, uploaderId: "u_mbah", uploaderName: "Dr. Mbah", createdAt: "2026-12-12", note: "Added ECG correlation", sizeBytes: 4_404_019, url: "/storage/thorax-walkthrough-v3.pdf" },
      { id: "v_tw_2", version: 2, uploaderId: "u_grace", uploaderName: "Grace K.", createdAt: "2026-11-03", sizeBytes: 4_101_220, url: "/storage/thorax-walkthrough-v2.pdf" },
      { id: "v_tw_1", version: 1, uploaderId: "u_awa", uploaderName: "Awa N.", createdAt: "2026-09-15", sizeBytes: 3_904_110, url: "/storage/thorax-walkthrough-v1.pdf" },
    ],
  },
  {
    id: "file_mediastinum",
    topicId: "top_thorax",
    title: "Mediastinum — Tutorial Notes",
    type: "notes",
    currentVersion: 2,
    uploaderName: "Awa N.",
    createdAt: "2026-10-02",
    updatedAt: "2026-11-20",
    pages: 6,
    sizeBytes: 1_205_300,
    location: thoraxLocation,
    versions: [
      { id: "v_md_2", version: 2, uploaderId: "u_awa", uploaderName: "Awa N.", createdAt: "2026-11-20", sizeBytes: 1_205_300, url: "/storage/mediastinum-v2.pdf" },
      { id: "v_md_1", version: 1, uploaderId: "u_awa", uploaderName: "Awa N.", createdAt: "2026-10-02", sizeBytes: 1_102_000, url: "/storage/mediastinum-v1.pdf" },
    ],
  },
  {
    id: "file_heart_borders",
    topicId: "top_thorax",
    title: "Heart Borders & Surface Anatomy",
    type: "pdf",
    currentVersion: 1,
    uploaderName: "Paul T.",
    createdAt: "2026-11-02",
    updatedAt: "2026-11-02",
    pages: 9,
    sizeBytes: 2_800_000,
    location: thoraxLocation,
    versions: [
      { id: "v_hb_1", version: 1, uploaderId: "u_paul", uploaderName: "Paul T.", createdAt: "2026-11-02", sizeBytes: 2_800_000, url: "/storage/heart-borders-v1.pdf" },
    ],
  },
  {
    id: "file_pleural_sim",
    topicId: "top_thorax",
    title: "Pleural Effusion — Case Simulation",
    type: "case_sim",
    currentVersion: 1,
    uploaderName: "Jean P.",
    createdAt: "2026-10-18",
    updatedAt: "2026-10-18",
    sizeBytes: 540_000,
    location: thoraxLocation,
    versions: [
      { id: "v_ps_1", version: 1, uploaderId: "u_jean", uploaderName: "Jean P.", createdAt: "2026-10-18", sizeBytes: 540_000, url: "/storage/pleural-sim-v1.pdf" },
    ],
  },
  {
    id: "file_thoracic_wall",
    topicId: "top_thorax",
    title: "Thoracic Wall — Summary Sheet",
    type: "notes",
    currentVersion: 4,
    uploaderName: "Grace K.",
    createdAt: "2026-05-10",
    updatedAt: "2026-10-05",
    pages: 2,
    sizeBytes: 420_000,
    location: thoraxLocation,
    versions: [
      { id: "v_tw2_4", version: 4, uploaderId: "u_grace", uploaderName: "Grace K.", createdAt: "2026-10-05", sizeBytes: 420_000, url: "/storage/thoracic-wall-v4.pdf" },
    ],
  },
  {
    id: "file_lungs",
    topicId: "top_thorax",
    title: "Lungs & Bronchial Tree",
    type: "pdf",
    currentVersion: 2,
    uploaderName: "Dr. Mbah",
    createdAt: "2026-06-01",
    updatedAt: "2026-09-28",
    pages: 11,
    sizeBytes: 3_100_000,
    location: thoraxLocation,
    versions: [
      { id: "v_lg_2", version: 2, uploaderId: "u_mbah", uploaderName: "Dr. Mbah", createdAt: "2026-09-28", sizeBytes: 3_100_000, url: "/storage/lungs-v2.pdf" },
    ],
  },
];

export const submissions: Submission[] = [
  {
    id: "sub_1",
    title: "Mediastinum — Tutorial Notes",
    type: "notes",
    submittedById: "u_awa",
    submittedByName: "Awa N.",
    topicId: "top_thorax",
    location: thoraxLocation,
    note: "Redrew the great vessels diagram and fixed the labels.",
    replacesFileId: "file_mediastinum",
    fromVersion: 2,
    toVersion: 3,
    status: "pending",
    createdAt: "2026-12-16",
  },
  {
    id: "sub_2",
    title: "Renal Physiology — Case Simulation",
    type: "case_sim",
    submittedById: "u_jean",
    submittedByName: "Jean P.",
    topicId: "top_kidney",
    location: { programme: "General Medicine", year: 2, semester: 1, subject: "Physiology", topic: "Kidney" },
    note: "Brand new case with three escalating scenarios.",
    replacesFileId: null,
    status: "pending",
    createdAt: "2026-12-14",
  },
  {
    id: "sub_3",
    title: "Brachial Plexus — Summary",
    type: "pdf",
    submittedById: "u_paul",
    submittedByName: "Paul T.",
    topicId: "top_upperlimb",
    location: { programme: "General Medicine", year: 2, semester: 1, subject: "Anatomy", topic: "Upper Limb" },
    note: "One-page revision sheet.",
    replacesFileId: null,
    status: "pending",
    createdAt: "2026-12-13",
  },
];
