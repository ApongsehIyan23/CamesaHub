import type { FileType, TileColor } from "@/types";

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Relative "2 days ago" style string, falling back to an absolute date. */
export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const days = Math.round((Date.now() - then) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "1 week ago";
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return formatDate(iso);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

export const fileTypeLabel: Record<FileType, string> = {
  pdf: "PDF",
  notes: "Notes",
  case_sim: "Case sim",
};

/** Tailwind classes for a tile/icon chip, keyed by the token palette. */
export const tileClasses: Record<TileColor, string> = {
  blue: "bg-tile-blue text-tile-blue-fg",
  teal: "bg-tile-teal text-tile-teal-fg",
  pink: "bg-tile-pink text-tile-pink-fg",
  violet: "bg-tile-violet text-tile-violet-fg",
  amber: "bg-tile-amber text-tile-amber-fg",
  green: "bg-tile-green text-tile-green-fg",
};
