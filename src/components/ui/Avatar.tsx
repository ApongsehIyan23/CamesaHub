import clsx from "clsx";

/** Initials avatar. Pass a full name; the first two initials are shown. */
export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      className={clsx(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent",
        className,
      )}
    >
      {initials}
    </span>
  );
}
