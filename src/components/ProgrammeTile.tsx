import { Link } from "react-router-dom";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { TileColor } from "@/types";
import { tileClasses } from "@/lib/format";

/** Card tile used for programmes and subjects on the Home / Browse grids. */
export function ProgrammeTile({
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
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-xs transition-colors hover:bg-surface-2"
    >
      <span
        className={clsx(
          "flex size-11 items-center justify-center rounded-[14px]",
          tileClasses[color],
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span>
        <span className="block text-[15px] font-bold leading-tight text-ink">
          {title}
        </span>
        <span className="text-xs font-medium text-ink-3">{subtitle}</span>
      </span>
    </Link>
  );
}
