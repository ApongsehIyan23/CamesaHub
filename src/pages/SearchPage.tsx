import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import type { SearchFilters } from "@/types";
import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import { FileRow } from "@/components/FileRow";
import { LoadingList, ErrorState, EmptyState } from "@/components/states/States";

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [filters, setFilters] = useState<SearchFilters>({});

  const programmes = useAsync(() => api.getProgrammes(), []);
  const subjects = useAsync(() => api.getSubjects("sem_gm_y2_s1"), []);
  const results = useAsync(
    () => api.searchFiles(q, filters),
    [q, JSON.stringify(filters)],
  );

  return (
    <div className="flex flex-col gap-4">
      <SearchBar
        defaultValue={q}
        autoFocus={!q}
        onSearch={(value) => setParams(value ? { q: value } : {})}
      />

      <FilterPanel
        filters={filters}
        onChange={setFilters}
        programmes={programmes.data ?? []}
        subjects={subjects.data ?? []}
      />

      {results.error ? (
        <ErrorState onRetry={results.reload} />
      ) : results.loading || !results.data ? (
        <LoadingList />
      ) : results.data.items.length === 0 ? (
        <EmptyState
          icon={<SearchX size={32} strokeWidth={1.6} />}
          title="No results"
          description={
            q
              ? `Nothing matched "${q}". Try a different word or clear the filters.`
              : "Type a topic, subject or title to search."
          }
        />
      ) : (
        <>
          <p className="text-[13px] text-ink-2">
            <b className="text-ink">{results.data.total} results</b>
            {q ? ` for "${q}"` : ""}
          </p>
          <div className="flex flex-col gap-3">
            {results.data.items.map(({ file }) => (
              <FileRow
                key={file.id}
                file={file}
                to={`/files/${file.id}`}
                meta={`${file.location.programme} · Yr ${file.location.year} · ${file.location.subject}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
