import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

/** A pill used for filters, sort toggles and tab-like controls. */
export function Chip({ active, children, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-[13px] py-2 text-[13px] font-semibold transition-colors",
        active
          ? "border-primary bg-primary text-white"
          : "border-border bg-surface text-ink-2 hover:bg-surface-2",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
