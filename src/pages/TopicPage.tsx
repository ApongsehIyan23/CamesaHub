import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";
import type { FileType } from "@/types";
import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { formatDate, formatRelative } from "@/lib/format";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FileRow } from "@/components/FileRow";
import { Chip } from "@/components/ui/Chip";
import { buttonClasses } from "@/components/ui/Button";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";

type TypeFilter = "all" | FileType;

const FILTERS: { key: TypeFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pdf", label: "PDF" },
  { key: "notes", label: "Notes" },
  { key: "case_sim", label: "Case sim" },
];

export function TopicPage() {
  const { topicId = "" } = useParams();
  const [filter, setFilter] = useState<TypeFilter>("all");
  const topic = useAsync(() => api.getTopic(topicId), [topicId]);
  const files = useAsync(() => api.getTopicFiles(topicId), [topicId]);

  const visible = useMemo(
    () =>
      (files.data ?? []).filter((f) => filter === "all" || f.type === filter),
    [files.data, filter],
  );

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs
        items={[
          { label: "Gen. Medicine", to: "/browse" },
          { label: "Yr 2", to: "/browse" },
          { label: "Anatomy", to: "/browse" },
          { label: topic.data?.name ?? "Topic" },
        ]}
      />
      <div>
        <h1 className="text-[22px] font-bold text-ink">
          {topic.data?.name ?? "Topic"}
        </h1>
        {topic.data && (
          <p className="mt-1 text-[13px] text-ink-2">
            {topic.data.fileCount} files · last updated{" "}
            {formatDate(topic.data.updatedAt)}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by file type">
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            active={filter === f.key}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {files.error ? (
        <ErrorState onRetry={files.reload} />
      ) : files.loading || !files.data ? (
        <LoadingList />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={32} strokeWidth={1.6} />}
          title="No files here yet"
          description="Seniors haven't added tutorials for this topic. If you have good notes, send them in for review."
          action={
            <Link to="/submit" className={buttonClasses("primary")}>
              Submit a file
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((f) => (
            <FileRow
              key={f.id}
              file={f}
              to={`/files/${f.id}`}
              meta={`${f.uploaderName} · ${formatRelative(f.updatedAt)}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
