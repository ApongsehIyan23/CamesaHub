import { Outlet, Link, NavLink, useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  Home,
  LayoutGrid,
  Search,
  Upload,
  Shield,
  Bell,
} from "lucide-react";
import type { ComponentType } from "react";
import { SearchBar } from "../SearchBar";
import { Avatar } from "../ui/Avatar";
import { buttonClasses } from "../ui/Button";
const currentStudent = { name: "Student" };

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex size-[34px] items-center justify-center rounded-[10px] bg-primary text-sm font-bold text-white">
        CM
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-bold text-ink">CAMESA Hub</span>
        <span className="text-[11px] font-medium text-ink-3">
          Academic resources
        </span>
      </span>
    </Link>
  );
}

interface NavItemDef {
  to: string;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  end?: boolean;
}

const NAV: NavItemDef[] = [
  { to: "/", label: "Home", Icon: Home, end: true },
  { to: "/browse", label: "Browse", Icon: LayoutGrid },
  { to: "/search", label: "Search", Icon: Search },
  { to: "/submit", label: "Submit", Icon: Upload },
];

function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface p-4 md:flex">
      <div className="px-1.5 pb-5">
        <Brand />
      </div>
      <nav className="flex flex-col gap-1">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-primary-soft text-primary"
                  : "text-ink-2 hover:bg-surface-2",
              )
            }
          >
            <Icon size={20} strokeWidth={1.8} />
            {label === "Submit" ? "Submit a file" : label}
          </NavLink>
        ))}
      </nav>
      <hr className="my-4 border-border" />
      <NavLink
        to="/admin"
        className="flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:bg-surface-2"
      >
        <Shield size={20} strokeWidth={1.8} /> VP admin
      </NavLink>
      <div className="mt-auto flex items-center gap-2.5 px-1.5 py-2.5">
        <Avatar name={currentStudent.name} />
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-ink">
            {currentStudent.name}
          </div>
          <div className="text-xs text-ink-3">Year 2 · Gen. Med</div>
        </div>
      </div>
    </aside>
  );
}

function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface md:hidden"
    >
      <div className="mx-auto flex max-w-[640px] items-center justify-around px-2 py-2.5">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                "flex flex-col items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold",
                isActive ? "bg-primary-soft text-primary" : "text-ink-3",
              )
            }
          >
            <Icon size={22} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function AppHeader() {
  const navigate = useNavigate();
  const goSearch = (q: string) =>
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[640px] items-center gap-3 px-5 py-3 md:max-w-none md:px-8">
        <div className="md:hidden">
          <Brand />
        </div>
        <div className="hidden w-full max-w-md md:block">
          <SearchBar onSearch={goSearch} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/submit"
            className={clsx("hidden md:inline-flex", buttonClasses("primary"))}
          >
            Submit a file
          </Link>
          <Link
            to="/search"
            aria-label="Search"
            className="flex size-10 items-center justify-center rounded-md border border-border bg-surface text-ink-2 hover:bg-surface-2 md:border-0"
          >
            <Bell size={20} strokeWidth={1.8} className="hidden md:block" />
            <Search size={20} strokeWidth={1.8} className="md:hidden" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Responsive shell: sidebar on desktop, bottom tab bar on mobile. */
export function AppLayout() {
  return (
    <div className="min-h-dvh md:flex">
      <Sidebar />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-[640px] flex-1 px-5 py-5 pb-24 md:max-w-4xl md:px-8 md:pb-10">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
