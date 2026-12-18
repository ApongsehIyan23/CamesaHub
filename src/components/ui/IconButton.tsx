import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only buttons must name their action for screen readers. */
  label: string;
  children: ReactNode;
  tone?: "default" | "danger";
}

export function IconButton({
  label,
  children,
  tone = "default",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={clsx(
        "flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface",
        "transition-colors hover:bg-surface-2",
        tone === "danger" ? "text-danger" : "text-ink-2",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
