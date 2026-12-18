/* ---------------------------------------------------------------------------
   Domain types for the CAMESA Academic Resource Hub.
   The hierarchy is: Programme > Year > Semester > Subject > Topic > File.
--------------------------------------------------------------------------- */

export type UserRole = "student" | "senior" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** The term a VP (admin) holds office for, e.g. "2026". Admins only. */
  term?: string;
}

/** Colour key used by subject/programme tiles. Maps to the tile palette. */
export type TileColor =
  | "blue"
  | "teal"
  | "pink"
  | "violet"
  | "amber"
  | "green";

export interface Programme {
  id: string;
  name: string;
  slug: string;
  years: number;
  fileCount: number;
  color: TileColor;
}

export interface Year {
  id: string;
  programmeId: string;
  number: number;
}

export interface Semester {
  id: string;
  yearId: string;
  number: 1 | 2;
}

export interface Subject {
  id: string;
  semesterId: string;
  name: string;
  slug: string;
  topicCount: number;
  fileCount: number;
  color: TileColor;
}

export interface Topic {
  id: string;
  subjectId: string;
  name: string;
  slug: string;
  fileCount: number;
  updatedAt: string; // ISO date
}

export type FileType = "pdf" | "notes" | "case_sim";

/** Human-readable path to where a file lives, denormalised for list/search rows. */
export interface FileLocation {
  programme: string;
  year: number;
  semester: number;
  subject: string;
  topic: string;
}

export interface FileVersion {
  id: string;
  version: number;
  uploaderId: string;
  uploaderName: string;
  createdAt: string; // ISO date
  note?: string;
  sizeBytes: number;
  /** Signed URL or storage key resolved by the backend. */
  url: string;
}

export interface ResourceFile {
  id: string;
  topicId: string;
  title: string;
  type: FileType;
  currentVersion: number;
  versions: FileVersion[];
  uploaderName: string;
  createdAt: string; // ISO date, first upload
  updatedAt: string; // ISO date, latest version
  pages?: number;
  sizeBytes: number;
  location: FileLocation;
}

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface Submission {
  id: string;
  title: string;
  type: FileType;
  submittedById: string;
  submittedByName: string;
  topicId: string;
  location: FileLocation;
  note?: string;
  /** Set when the submission improves an existing file (a new version). */
  replacesFileId?: string | null;
  fromVersion?: number;
  toVersion?: number;
  status: SubmissionStatus;
  createdAt: string; // ISO date
}

/** Payload the submit form sends; the backend creates a pending Submission. */
export interface SubmissionInput {
  title: string;
  type: FileType;
  topicId: string;
  note?: string;
  replacesFileId?: string | null;
  /** Upload handle returned by POST /uploads, not the raw file. */
  uploadId: string;
}

export interface SearchFilters {
  programmeId?: string;
  year?: number;
  subjectId?: string;
  type?: FileType;
}

export interface SearchResult {
  file: ResourceFile;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
