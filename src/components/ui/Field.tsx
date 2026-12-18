import clsx from "clsx";
import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const control =
  "w-full rounded-md border border-border bg-surface px-3.5 py-3 text-[15px] text-ink " +
  "outline-none placeholder:text-ink-3 focus:border-primary focus:ring-[3px] focus:ring-primary/15";

export function Field({
  label,
  htmlFor,
  help,
  children,
  ...props
}: {
  label: ReactNode;
  htmlFor?: string;
  help?: ReactNode;
  children: ReactNode;
} & Omit<LabelHTMLAttributes<HTMLDivElement>, "children">) {
  return (
    <div className="flex flex-col gap-1.5" {...props}>
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      {children}
      {help && <span className="text-xs text-ink-3">{help}</span>}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx(control, className)} {...props} />;
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={clsx(control, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx(control, "resize-y", className)} {...props} />;
}
