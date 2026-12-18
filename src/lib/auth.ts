/* Minimal client-side auth for the admin area. A production build should use
   httpOnly cookies or a token in memory plus refresh; this is enough to gate
   the admin routes in the starter. */

const KEY = "camesa_admin_token";
const USER_KEY = "camesa_admin_user";

export const getToken = (): string | null => localStorage.getItem(KEY);
export const setToken = (token: string): void => localStorage.setItem(KEY, token);
export const clearToken = (): void => {
  localStorage.removeItem(KEY);
  localStorage.removeItem(USER_KEY);
};
export const isAuthed = (): boolean => Boolean(getToken());

export const setUser = (user: { id: string; name: string; role: string; term?: string }): void =>
  localStorage.setItem(USER_KEY, JSON.stringify(user));
export const getUser = (): { id: string; name: string; role: string; term?: string } | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
};
