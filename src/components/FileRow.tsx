import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { ResourceFile } from "@/types";
import { FileTypeIcon } from "./FileTypeIcon";
import { Badge, FileTypeBadge } from "./ui/Badge";

/** A single file in a list. `meta` overrides the default (uploader · date). */
export function FileRow({
  file,
  to,
  meta,
  trailing,
}: {
  file: ResourceFile;
  to?: string;
  meta?: ReactNode;
  trailing?: ReactNode;
}) {
  const inner = (
    <>
      <FileTypeIcon type={file.type} />
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 truncate text-sm font-semibold text-ink">
          {file.title}
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
          <FileTypeBadge type={file.type} />
          <span>{meta ?? `${file.uploaderName}`}</span>
        </div>
      </div>
      {trailing ?? <Badge tone="version">v{file.currentVersion}</Badge>}
    </>
  );

  const className =
    "flex items-center gap-3 rounded-card border border-border bg-surface p-3.5 shadow-xs";

  return to ? (
    <Link to={to} className={`${className} transition-colors hover:bg-surface-2`}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  );
}
