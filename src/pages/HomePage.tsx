import { Link, useNavigate } from "react-router-dom";
import { Upload } from "lucide-react";
import * as api from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { formatRelative } from "@/lib/format";
import { programmeIcon } from "@/lib/catalogIcons";
import { SearchBar } from "@/components/SearchBar";
import { ProgrammeTile } from "@/components/ProgrammeTile";
import { FileRow } from "@/components/FileRow";
import { LoadingList, ErrorState } from "@/components/states/States";
import { buttonClasses } from "@/components/ui/Button";

export function HomePage() {
  const navigate = useNavigate();
  const programmes = useAsync(() => api.getProgrammes(), []);
  const recent = useAsync(() => api.getRecentFiles(3), []);

  return (
    <div className="flex flex-col gap-[18px]">
      <SearchBar
        className="md:hidden"
        onSearch={(q) =>
          navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search")
        }
      />

      {/* submit prompt */}
      <div className="flex items-center gap-3.5 rounded-card border border-[#ddd8fb] bg-accent-soft p-4">
        <span className="flex size-11 items-center justify-center rounded-[14px] bg-white text-accent">
          <Upload size={22} strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold text-ink">Improved a tutorial?</div>
          <div className="text-xs leading-snug text-ink-2">
            Send a new version to the VP for review.
          </div>
        </div>
        <Link
          to="/submit"
          className={buttonClasses("primary", {
            size: "sm",
            className: "bg-accent hover:brightness-95",
          })}
        >
          Submit
        </Link>
      </div>

      {/* programmes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-ink">Programmes</h2>
          <Link to="/browse" className="text-[13px] font-semibold text-primary">
            View all
          </Link>
        </div>
        {programmes.error ? (
          <ErrorState onRetry={programmes.reload} />
        ) : programmes.loading || !programmes.data ? (
          <LoadingList rows={2} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {programmes.data.map((p) => (
              <ProgrammeTile
                key={p.id}
                to="/browse"
                color={p.color}
                icon={programmeIcon(p.slug)}
                title={p.name}
                subtitle={`${p.years} years · ${p.fileCount} files`}
              />
            ))}
          </div>
        )}
      </section>

      {/* recently added */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-ink">Recently added</h2>
          <Link to="/search" className="text-[13px] font-semibold text-primary">
            See all
          </Link>
        </div>
        {recent.error ? (
          <ErrorState onRetry={recent.reload} />
        ) : recent.loading || !recent.data ? (
          <LoadingList rows={3} />
        ) : (
          <div className="flex flex-col gap-3">
            {recent.data.map((f) => (
              <FileRow
                key={f.id}
                file={f}
                to={`/files/${f.id}`}
                meta={`${f.uploaderName} · ${formatRelative(f.updatedAt)}`}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
