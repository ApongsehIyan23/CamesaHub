import type { ReactNode } from "react";
import { AlertTriangle, FolderPlus, RefreshCw } from "lucide-react";
import { Button } from "../ui/Button";

/* --------------------------------- Loading -------------------------------- */

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-3.5">
      <div className="skeleton size-11 rounded-md" />
      <div className="flex-1">
        <div className="skeleton mb-2 h-3 w-4/5 rounded" />
        <div className="skeleton h-2.5 w-1/2 rounded" />
      </div>
      <div className="skeleton h-4 w-7 rounded-full" />
    </div>
  );
}

/** List skeleton shown while a collection loads. */
export function LoadingList({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-busy="true"
      aria-label="Loading"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

/* ---------------------------------- Empty --------------------------------- */

export function EmptyState({
  icon = <FolderPlus size={32} strokeWidth={1.6} />,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3.5 px-6 py-10 text-center">
      <div className="flex size-[72px] items-center justify-center rounded-[22px] bg-primary-soft text-primary">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="max-w-[280px] text-sm leading-relaxed text-ink-2">
        {description}
      </p>
      {action}
    </div>
  );
}

/* ---------------------------------- Error --------------------------------- */

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this page. Check your connection and try again.",
  code,
  onRetry,
}: {
  title?: string;
  description?: string;
  code?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center gap-3.5 px-6 py-10 text-center"
      role="alert"
    >
      <div className="flex size-[72px] items-center justify-center rounded-[22px] bg-danger-soft text-danger">
        <AlertTriangle size={32} strokeWidth={1.6} />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="max-w-[280px] text-sm leading-relaxed text-ink-2">
        {description}
      </p>
      {onRetry && (
        <Button onClick={onRetry}>
          <RefreshCw size={18} strokeWidth={1.8} /> Try again
        </Button>
      )}
      {code && <span className="text-xs text-ink-3">{code}</span>}
    </div>
  );
}
