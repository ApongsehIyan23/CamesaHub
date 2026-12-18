import { Plus, RotateCcw } from "lucide-react";
import type { Submission } from "@/types";
import { formatRelative } from "@/lib/format";
import { Card } from "./ui/Card";
import { Badge, FileTypeBadge } from "./ui/Badge";
import { FileTypeIcon } from "./FileTypeIcon";
import { Button } from "./ui/Button";

/** Pending submission in the admin queue, with approve / reject actions. */
export function SubmissionCard({
  submission,
  onApprove,
  onReject,
  busy,
}: {
  submission: Submission;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  busy?: boolean;
}) {
  const s = submission;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <FileTypeIcon type={s.type} size={40} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold leading-snug text-ink">{s.title}</div>
          <div className="mt-0.5 text-xs text-ink-3">
            {s.submittedByName} · {s.location.subject} · {s.location.topic} ·{" "}
            {formatRelative(s.createdAt)}
          </div>
        </div>
        <Badge tone="pending">Pending</Badge>
      </div>

      {s.note && (
        <p className="rounded-md bg-surface-2 px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">
          “{s.note}”
        </p>
      )}

      <div className="flex items-center gap-1.5 text-xs text-ink-3">
        {s.replacesFileId ? (
          <>
            <RotateCcw size={15} strokeWidth={1.8} aria-hidden="true" />
            New version
            <Badge tone="version">
              v{s.fromVersion} → v{s.toVersion}
            </Badge>
          </>
        ) : (
          <>
            <Plus size={15} strokeWidth={1.8} aria-hidden="true" />
            New tutorial
            <FileTypeBadge type={s.type} />
          </>
        )}
      </div>

      <div className="flex gap-2.5">
        <Button
          variant="danger"
          size="sm"
          className="flex-1"
          disabled={busy}
          onClick={() => onReject(s.id)}
        >
          Reject
        </Button>
        <Button
          variant="success"
          size="sm"
          className="flex-[1.6]"
          disabled={busy}
          onClick={() => onApprove(s.id)}
        >
          Approve &amp; publish
        </Button>
      </div>
    </Card>
  );
}
