import { useParams } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NavRow } from "@/components/NavRow";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";

/** Topics within a subject. Reached from Browse. */
export function SubjectPage() {
  const { subjectId = "" } = useParams();
  const subject = useAsync(() => api.getSubject(subjectId), [subjectId]);
  const topics = useAsync(() => api.getTopics(subjectId), [subjectId]);

  const name = subject.data?.name ?? "Subject";

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs
        items={[
          { label: "General Medicine", to: "/browse" },
          { label: "Year 2", to: "/browse" },
          { label: "Semester 1", to: "/browse" },
          { label: "Subjects", to: "/browse" },
          { label: name },
        ]}
      />
      <h1 className="text-[22px] font-bold text-ink">{name}</h1>

      {topics.error ? (
        <ErrorState onRetry={topics.reload} />
      ) : topics.loading || !topics.data ? (
        <LoadingList />
      ) : topics.data.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={32} strokeWidth={1.6} />}
          title="No topics yet"
          description="No topics have been added for this subject. Seniors can submit the first files."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {topics.data.map((t) => (
            <NavRow
              key={t.id}
              to={`/topics/${t.id}`}
              color={subject.data?.color ?? "blue"}
              icon={<span className="text-sm font-bold">{t.name[0]}</span>}
              title={t.name}
              subtitle={`${t.fileCount} files`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
