import { Fragment } from "react";
import { Link } from "react-router-dom";

export interface Crumb {
  label: string;
  to?: string;
}

/** Breadcrumb trail for the drill-down hierarchy. The last item is current. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={i}>
              <li>
                {item.to && !last ? (
                  <Link
                    to={item.to}
                    className="font-semibold text-ink-2 hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={last ? "font-bold text-ink" : "font-semibold text-ink-2"}
                    aria-current={last ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
              {!last && <li aria-hidden="true" className="text-ink-3">›</li>}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
