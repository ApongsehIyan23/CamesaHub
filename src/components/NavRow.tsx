import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { TileColor } from "@/types";
import { tileClasses } from "@/lib/format";

/** A drill-down row (subject, topic, …): coloured icon, title, subtitle, chevron. */
export function NavRow({
  to,
  color,
  icon,
  title,
  subtitle,
}: {
  to: string;
  color: TileColor;
  icon: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-card border border-border bg-surface p-4 shadow-xs transition-colors hover:bg-surface-2"
    >
      <span
        className={clsx(
          "flex size-10 shrink-0 items-center justify-center rounded-md",
          tileClasses[color],
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-tight text-ink">
          {title}
        </span>
        <span className="text-xs text-ink-3">{subtitle}</span>
      </span>
      <ChevronRight size={18} className="text-ink-3" aria-hidden="true" />
    </Link>
  );
}
