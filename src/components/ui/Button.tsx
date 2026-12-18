import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "success"
  | "danger";

const base =
  "inline-flex items-center justify-center gap-2 font-semibold rounded-md " +
  "transition-colors disabled:opacity-50 disabled:pointer-events-none select-none";

const sizes = {
  md: "min-h-12 px-[18px] text-[15px]",
  sm: "min-h-10 px-[14px] text-sm",
};

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white shadow-card hover:bg-primary-strong",
  secondary:
    "bg-surface text-ink border border-border hover:bg-surface-2",
  ghost: "bg-transparent text-primary hover:bg-primary-soft",
  success: "bg-success text-white hover:brightness-95",
  danger: "bg-danger-soft text-danger hover:brightness-95",
};

/** Shared classes so a <Link> can look like a button without wrapping one. */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  opts: { size?: keyof typeof sizes; block?: boolean; className?: string } = {},
): string {
  const { size = "md", block, className } = opts;
  return clsx(base, sizes[size], variants[variant], block && "w-full", className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: keyof typeof sizes;
  block?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  block,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClasses(variant, { size, block, className })}
      {...props}
    />
  );
}
