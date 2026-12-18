import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Download, Upload } from "lucide-react";
import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { formatBytes, formatDate } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Badge, FileTypeBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingList, ErrorState } from "@/components/states/States";

export function FileViewPage() {
  const { fileId = "" } = useParams();
  const { data: file, loading, error, reload } = useAsync(
    () => api.getFile(fileId),
    [fileId],
  );

  async function download() {
    const url = await api.getDownloadUrl(fileId);
    window.open(url, "_blank", "noopener");
  }

  if (error) return <ErrorState onRetry={reload} />;
  if (loading || !file) return <LoadingList rows={4} />;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <Breadcrumbs
        items={[
          { label: file.location.subject, to: "/browse" },
          { label: file.location.topic, to: `/topics/${file.topicId}` },
          { label: file.title },
        ]}
      />

      {/* preview */}
      <div className="relative rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="h-40 overflow-hidden rounded-[10px] border border-border bg-white p-4 shadow-md">
          <div className="mb-1.5 h-3 w-3/5 rounded bg-ink/80" />
          <div className="mb-4 h-2 w-2/5 rounded bg-ink-3" />
          {[100, 95, 88, 72].map((w) => (
            <div
              key={w}
              className="mb-2 h-[7px] rounded bg-border"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <span className="absolute left-7 top-7">
          <Badge tone={file.type === "pdf" ? "pdf" : file.type === "notes" ? "note" : "sim"}>
            {file.type === "pdf" ? "PDF" : file.type === "notes" ? "Notes" : "Case sim"}
            {file.pages ? ` · page 1 of ${file.pages}` : ""}
          </Badge>
        </span>
      </div>

      {/* title */}
      <div>
        <h1 className="text-xl font-bold leading-7 text-ink">{file.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <FileTypeBadge type={file.type} />
          <Badge tone="approved">Published</Badge>
          <Badge tone="version">Version {file.currentVersion}</Badge>
        </div>
      </div>

      {/* details */}
      <Card className="flex flex-col gap-3">
        <Row k="Location">
          {file.location.programme} · Yr {file.location.year} · Sem{" "}
          {file.location.semester}
          <br />
          {file.location.subject} · {file.location.topic}
        </Row>
        <hr className="border-border" />
        <Row k="Uploaded by">{file.uploaderName}</Row>
        <Row k="Date">{formatDate(file.updatedAt)}</Row>
        <Row k="Size">{formatBytes(file.sizeBytes)}</Row>
        {file.pages && <Row k="Pages">{file.pages}</Row>}
      </Card>

      {/* version history */}
      <section>
        <h2 className="mb-2.5 text-[11px] font-bold uppercase tracking-wide text-ink-2">
          Version history
        </h2>
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          {file.versions.map((v, i) => (
            <div key={v.id}>
              {i > 0 && <hr className="border-border" />}
              <div className="flex items-center gap-3 px-4 py-3">
                <Badge tone={i === 0 ? "approved" : "version"}>v{v.version}</Badge>
                <div className="flex-1">
                  <div className="text-[13px] font-semibold text-ink">
                    {i === 0 ? "Current · " : ""}
                    {v.uploaderName}
                  </div>
                  <div className="text-xs text-ink-3">
                    {formatDate(v.createdAt)}
                    {v.note ? ` · ${v.note}` : ""}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* actions */}
      <div className="flex gap-3">
        <Link
          to="/submit"
          aria-label="Submit an improved version"
          className="flex min-h-12 items-center justify-center rounded-md border border-border bg-surface px-4 text-ink-2 hover:bg-surface-2"
        >
          <Upload size={20} strokeWidth={1.8} />
        </Link>
        <Button block onClick={download}>
          <Download size={20} strokeWidth={1.8} /> Download
        </Button>
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="shrink-0 text-ink-3">{k}</span>
      <span className="text-right font-semibold text-ink">{children}</span>
    </div>
  );
}
