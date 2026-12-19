import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { FileType, Subject, Topic, ResourceFile, Submission } from "@/types";
import * as api from "@/lib/api";
import { clearToken, getUser } from "@/lib/auth";
import { fileTypeLabel } from "@/lib/format";
import { useAsync } from "@/hooks/useAsync";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { FileTypeIcon } from "@/components/FileTypeIcon";
import { SubmissionCard } from "@/components/SubmissionCard";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";
import { Field, Input, Select } from "@/components/ui/Field";

export function DashboardPage() {
  const navigate = useNavigate();
  const uploadInput = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"pending" | "files">("pending");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [showUploadForm, setShowUploadForm] = useState(false);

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
      <input
        ref={uploadInput}
        type="file"
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          if (f) { setUploadFile(f); setShowUploadForm(true); }
          e.target.value = "";
        }}
      />

      {showUploadForm && uploadFile && (
        <AdminUploadForm
          file={uploadFile}
          onClose={() => { setShowUploadForm(false); setUploadFile(null); }}
          onDone={() => { setShowUploadForm(false); setUploadFile(null); managed.reload(); stats.reload(); }}
        />
      )}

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

function AdminUploadForm({
  file,
  onClose,
  onDone,
}: {
  file: File;
  onClose: () => void;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(file.name.replace(/\.[^.]+$/, ""));
  const [type, setType] = useState<FileType>("pdf");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getSubjects("sem_gm_y2_s1").then((s) => {
      setSubjects(s);
      if (s.length) setSelectedSubjectId(s[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;
    api.getTopics(selectedSubjectId).then((t) => {
      setTopics(t);
      if (t.length) setTopicId(t[0].id);
    }).catch(() => {});
  }, [selectedSubjectId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !topicId) { setError("Fill in all fields."); return; }
    setBusy(true);
    setError(null);
    try {
      const { uploadId } = await api.uploadFile(file);
      await api.adminCreateFile({ uploadId, title: title.trim(), type, topicId });
      onDone();
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="relative flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Upload new file</h3>
        <IconButton label="Cancel" onClick={onClose}><X size={18} strokeWidth={1.8} /></IconButton>
      </div>
      <p className="truncate text-xs text-ink-3">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Field label="Title" htmlFor="admin-title">
          <Input id="admin-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="File type" htmlFor="admin-type">
          <Select id="admin-type" value={type} onChange={(e) => setType(e.target.value as FileType)}>
            {(["pdf", "notes", "case_sim"] as FileType[]).map((t) => (
              <option key={t} value={t}>{fileTypeLabel[t]}</option>
            ))}
          </Select>
        </Field>
        <Field label="Subject" htmlFor="admin-subject">
          <Select id="admin-subject" value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Topic" htmlFor="admin-topic">
          <Select id="admin-topic" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
        {error && <p className="text-[13px] font-medium text-danger">{error}</p>}
        <Button type="submit" block disabled={busy}>
          {busy ? "Uploading…" : "Upload"}
        </Button>
      </form>
    </Card>
  );
}
