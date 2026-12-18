import type { FileType, Programme, SearchFilters, Subject } from "@/types";
import { fileTypeLabel } from "@/lib/format";

const chipSelect =
  "rounded-full border border-border bg-surface px-3 py-2 text-[13px] font-semibold " +
  "text-ink-2 outline-none focus:border-primary cursor-pointer";

/**
 * Filter row for search results: programme, year, subject and file type.
 * Controlled — the page owns `filters` state and passes `onChange`.
 */
export function FilterPanel({
  filters,
  onChange,
  programmes,
  subjects,
  years = [1, 2, 3, 4, 5, 6],
}: {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  programmes: Programme[];
  subjects: Subject[];
  years?: number[];
}) {
  const set = (patch: Partial<SearchFilters>) =>
    onChange({ ...filters, ...patch });

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
      <select
        aria-label="Programme"
        className={chipSelect}
        value={filters.programmeId ?? ""}
        onChange={(e) => set({ programmeId: e.target.value || undefined })}
      >
        <option value="">Programme</option>
        {programmes.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Year"
        className={chipSelect}
        value={filters.year ?? ""}
        onChange={(e) =>
          set({ year: e.target.value ? Number(e.target.value) : undefined })
        }
      >
        <option value="">Year</option>
        {years.map((y) => (
          <option key={y} value={y}>
            Year {y}
          </option>
        ))}
      </select>

      <select
        aria-label="Subject"
        className={chipSelect}
        value={filters.subjectId ?? ""}
        onChange={(e) => set({ subjectId: e.target.value || undefined })}
      >
        <option value="">Subject</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        aria-label="File type"
        className={chipSelect}
        value={filters.type ?? ""}
        onChange={(e) =>
          set({ type: (e.target.value || undefined) as FileType | undefined })
        }
      >
        <option value="">Type</option>
        {(["pdf", "notes", "case_sim"] as FileType[]).map((t) => (
          <option key={t} value={t}>
            {fileTypeLabel[t]}
          </option>
        ))}
      </select>
    </div>
  );
}
