import { useState } from "react";
import { Search } from "lucide-react";

/** Accessible search field. Submits on Enter and calls `onSearch(query)`. */
export function SearchBar({
  defaultValue = "",
  placeholder = "Search tutorials, topics, subjects",
  autoFocus,
  onSearch,
  className,
}: {
  defaultValue?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onSearch: (query: string) => void;
  className?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className={
        "flex items-center gap-2.5 rounded-md border border-border bg-surface-2 px-3.5 py-3 " +
        "text-ink-3 focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15 " +
        (className ?? "")
      }
    >
      <Search size={20} strokeWidth={1.8} aria-hidden="true" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3"
      />
    </form>
  );
}
