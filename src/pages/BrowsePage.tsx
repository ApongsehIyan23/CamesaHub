import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { subjectIcon } from "@/lib/catalogIcons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NavRow } from "@/components/NavRow";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";

// Demo semester. In the real app this id comes from the route
// (/programmes/:p/years/:y/semesters/:s/subjects).
const DEMO_SEMESTER = "sem_gm_y2_s1";

export function BrowsePage() {
  const { data, loading, error, reload } = useAsync(
    () => api.getSubjects(DEMO_SEMESTER),
    [],
  );

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs
        items={[
          { label: "General Medicine", to: "/browse" },
          { label: "Year 2", to: "/browse" },
          { label: "Semester 1", to: "/browse" },
          { label: "Subjects" },
        ]}
      />
      <div>
        <h1 className="text-[22px] font-bold text-ink">Subjects</h1>
        <p className="mt-1 text-[13px] text-ink-2">
          Pick a subject to see its topics and files.
        </p>
      </div>

      {error ? (
        <ErrorState onRetry={reload} />
      ) : loading || !data ? (
        <LoadingList />
      ) : data.length === 0 ? (
        <EmptyState
          title="No subjects yet"
          description="This semester hasn't been set up. Check back soon."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {data.map((s) => (
            <NavRow
              key={s.id}
              to={`/subjects/${s.id}`}
              color={s.color}
              icon={subjectIcon(s.slug)}
              title={s.name}
              subtitle={`${s.topicCount} topics · ${s.fileCount} files`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
