import type {
  Programme,
  Subject,
  Topic,
  ResourceFile,
  Submission,
  SubmissionInput,
  SearchFilters,
  SearchResult,
  Paginated,
  User,
} from "@/types";
import { getToken } from "./auth";

/* ---------------------------------------------------------------------------
   Data layer. Every screen talks to this module. All bodies now call the
   Node.js + Neon backend via request(). Exported signatures are unchanged.
--------------------------------------------------------------------------- */

export const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? "/api";

export async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new ApiError(res.status, await safeText(res));
  return (await res.json()) as T;
}

async function safeText(res: Response): Promise<string> {
  try {
    return await res.text();
  } catch {
    return res.statusText;
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ------------------------------ Catalogue ------------------------------ */

export const getProgrammes = (): Promise<Programme[]> =>
  request("/programmes");

export const getSubjects = (semesterId: string): Promise<Subject[]> =>
  request(`/semesters/${semesterId}/subjects`);

export const getSubject = (subjectId: string): Promise<Subject> =>
  request(`/subjects/${subjectId}`);

export const getTopics = (subjectId: string): Promise<Topic[]> =>
  request(`/subjects/${subjectId}/topics`);

export const getTopic = (topicId: string): Promise<Topic> =>
  request(`/topics/${topicId}`);

export const getTopicFiles = (topicId: string): Promise<ResourceFile[]> =>
  request(`/topics/${topicId}/files`);

export const getFile = (fileId: string): Promise<ResourceFile> =>
  request(`/files/${fileId}`);

export const getRecentFiles = (limit = 5): Promise<ResourceFile[]> =>
  request(`/files/recent?limit=${limit}`);

export const getDownloadUrl = async (fileId: string): Promise<string> => {
  const data = await request<{ url: string }>(`/files/${fileId}/download`);
  return data.url;
};

/* -------------------------------- Search -------------------------------- */

export function searchFiles(
  query: string,
  filters: SearchFilters = {},
  page = 1,
  pageSize = 20,
): Promise<Paginated<SearchResult>> {
  const params = new URLSearchParams();
  params.set("q", query);
  if (filters.programmeId) params.set("programmeId", filters.programmeId);
  if (filters.year) params.set("year", String(filters.year));
  if (filters.subjectId) params.set("subjectId", filters.subjectId);
  if (filters.type) params.set("type", filters.type);
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));
  return request(`/search?${params}`);
}

/* ------------------------------ Submissions ----------------------------- */

export async function uploadFile(file: File): Promise<{ uploadId: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/uploads`, { method: "POST", body: form });
  if (!res.ok) throw new ApiError(res.status, await safeText(res));
  return (await res.json()) as { uploadId: string };
}

export async function createSubmission(
  input: SubmissionInput,
): Promise<Submission> {
  return request("/submissions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/* --------------------------------- Admin -------------------------------- */

export async function login(
  email: string,
  password: string,
): Promise<{ token: string; user: User }> {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export const getPendingSubmissions = (): Promise<Submission[]> =>
  request("/admin/submissions?status=pending", {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });

export const approveSubmission = (id: string): Promise<{ ok: true }> =>
  request(`/admin/submissions/${id}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });

export const rejectSubmission = (
  id: string,
  reason?: string,
): Promise<{ ok: true }> =>
  request(`/admin/submissions/${id}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ reason }),
  });

export const deleteFile = (id: string): Promise<{ ok: true }> =>
  request(`/admin/files/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });

export const adminCreateFile = (body: {
  uploadId: string;
  title: string;
  type: string;
  topicId: string;
}): Promise<ResourceFile> =>
  request("/admin/files", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  });

export const getStats = (): Promise<{
  pending: number;
  files: number;
  addedThisTerm: number;
}> =>
  request("/admin/stats", {
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
