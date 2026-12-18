import clsx from "clsx";
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** `shadow` (default) uses a soft shadow, `flat` uses border only. */
  elevation?: "shadow" | "flat";
}

export function Card({
  elevation = "shadow",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-card border border-border bg-surface p-4",
        elevation === "shadow" && "shadow-card",
        className,
      )}
      {...props}
    />
  );
}
