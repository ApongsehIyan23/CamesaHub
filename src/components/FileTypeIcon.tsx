import clsx from "clsx";
import { FileText, NotebookText, FlaskConical } from "lucide-react";
import type { FileType } from "@/types";

const map = {
  pdf: { Icon: FileText, cls: "bg-pdf-soft text-pdf" },
  notes: { Icon: NotebookText, cls: "bg-note-soft text-note" },
  case_sim: { Icon: FlaskConical, cls: "bg-sim-soft text-sim" },
} as const;

/** Rounded colour chip with the icon for a given file type. */
export function FileTypeIcon({
  type,
  size = 44,
}: {
  type: FileType;
  size?: number;
}) {
  const { Icon, cls } = map[type];
  return (
    <span
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-md",
        cls,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Icon size={size * 0.5} strokeWidth={1.8} />
    </span>
  );
}
