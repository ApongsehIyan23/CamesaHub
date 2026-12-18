import clsx from "clsx";
import type { ReactNode } from "react";
import type { FileType } from "@/types";
import { fileTypeLabel } from "@/lib/format";

type BadgeTone =
  | "pdf"
  | "note"
  | "sim"
  | "version"
  | "pending"
  | "approved";

const tones: Record<BadgeTone, string> = {
  pdf: "bg-pdf-soft text-pdf",
  note: "bg-note-soft text-note",
  sim: "bg-sim-soft text-sim",
  version: "bg-surface-2 text-ink-2 border border-border",
  pending: "bg-warning-soft text-warning",
  approved: "bg-success-soft text-success",
};

export function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-[9px] py-1 text-[11px] font-bold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Convenience badge that renders the correct tone/label for a file type. */
export function FileTypeBadge({ type }: { type: FileType }) {
  const tone = type === "pdf" ? "pdf" : type === "notes" ? "note" : "sim";
  return <Badge tone={tone}>{fileTypeLabel[type]}</Badge>;
}
