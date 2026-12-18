import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { ResourceFile, Submission } from "@/types";
import * as api from "@/lib/api";
import { clearToken, getUser } from "@/lib/auth";
import { useAsync } from "@/hooks/useAsync";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { FileTypeIcon } from "@/components/FileTypeIcon";
import { SubmissionCard } from "@/components/SubmissionCard";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";

export function DashboardPage() {
  const navigate = useNavigate();
  const uploadInput = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"pending" | "files">("pending");

  const stats = useAsync(() => api.getStats(), []);
  const pending = useAsync(() => api.getPendingSubmissions(), []);
  const managed = useAsync(() => api.getRecentFiles(6), []);

  const [resolved, setResolved] = useState<Record<string, true>>({});
  const [removed, setRemoved] = useState<Record<string, true>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function act(
    id: string,
    fn: (id: string) => Promise<unknown>,
  ) {
    setBusyId(id);
    try {
      await fn(id);
      setResolved((r) => ({ ...r, [id]: true }));
    } finally {
      setBusyId(null);
    }
  }

  async function removeFile(file: ResourceFile) {
    if (!window.confirm(`Delete "${file.title}"? This can't be undone.`)) return;
    await api.deleteFile(file.id);
    setRemoved((r) => ({ ...r, [file.id]: true }));
  }

  const visiblePending = (pending.data ?? []).filter(
    (s: Submission) => !resolved[s.id],
  );
  const visibleFiles = (managed.data ?? []).filter((f) => !removed[f.id]);

  return (
    <div className="flex flex-col gap-4">
      {/* header */}
      <header className="-mx-5 -mt-5 mb-1 flex items-center gap-3 border-b border-border bg-surface px-5 py-4 md:-mx-8 md:px-8">
        <span className="flex size-[34px] items-center justify-center rounded-[10px] bg-ink text-xs font-bold text-white">
          VP
        </span>
        <div className="leading-tight">
          <div className="text-[15px] font-bold text-ink">Admin</div>
          <div className="text-[11px] text-ink-3">
            {getUser()?.name ?? "Admin"} · VP Academics
          </div>
        </div>
        <IconButton
          label="Sign out"
          className="ml-auto"
          onClick={() => {
            clearToken();
            navigate("/");
          }}
        >
          <LogOut size={20} strokeWidth={1.8} />
        </IconButton>
      </header>

      <Button block onClick={() => uploadInput.current?.click()}>
        <Plus size={20} strokeWidth={1.8} /> Upload new file
      </Button>
      <input ref={uploadInput} type="file" className="sr-only" aria-hidden="true" />

      {/* stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <Stat value={stats.data?.pending} label="Pending" tone="text-warning" />
        <Stat value={stats.data?.files} label="Files" />
        <Stat value={stats.data?.addedThisTerm} label="This term" />
      </div>

      {/* tabs */}
      <div className="flex gap-2" role="tablist" aria-label="Dashboard views">
        <Chip
          role="tab"
          aria-selected={tab === "pending"}
          active={tab === "pending"}
          onClick={() => setTab("pending")}
        >
          Pending · {visiblePending.length}
        </Chip>
        <Chip
          role="tab"
          aria-selected={tab === "files"}
          active={tab === "files"}
          onClick={() => setTab("files")}
        >
          All files
        </Chip>
      </div>

      {tab === "pending" ? (
        pending.error ? (
          <ErrorState onRetry={pending.reload} />
        ) : pending.loading || !pending.data ? (
          <LoadingList rows={2} />
        ) : visiblePending.length === 0 ? (
          <EmptyState
            title="Nothing pending"
            description="You're all caught up. New submissions from seniors will appear here."
          />
        ) : (
          <div className="flex flex-col gap-4">
            {visiblePending.map((s) => (
              <SubmissionCard
                key={s.id}
                submission={s}
                busy={busyId === s.id}
                onApprove={(id) => act(id, api.approveSubmission)}
                onReject={(id) => act(id, api.rejectSubmission)}
              />
            ))}
          </div>
        )
      ) : managed.error ? (
        <ErrorState onRetry={managed.reload} />
      ) : managed.loading || !managed.data ? (
        <LoadingList rows={3} />
      ) : (
        <div className="flex flex-col gap-2.5">
          {visibleFiles.map((f) => (
            <Card key={f.id} className="flex items-center gap-3 p-3.5">
              <FileTypeIcon type={f.type} size={38} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {f.title}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-ink-3">
                  <Badge tone="version">v{f.currentVersion}</Badge>
                  <span>
                    {f.location.subject} · {f.location.topic}
                  </span>
                </div>
              </div>
              <IconButton label="Replace with new version">
                <RotateCcw size={18} strokeWidth={1.8} />
              </IconButton>
              <IconButton
                label="Delete file"
                tone="danger"
                onClick={() => removeFile(f)}
              >
                <Trash2 size={18} strokeWidth={1.8} />
              </IconButton>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({
  value,
  label,
  tone = "text-ink",
}: {
  value?: number;
  label: string;
  tone?: string;
}) {
  return (
    <Card className="p-3.5">
      <div className={`text-[22px] font-bold ${tone}`}>
        {value ?? "—"}
      </div>
      <div className="text-xs text-ink-3">{label}</div>
    </Card>
  );
}
