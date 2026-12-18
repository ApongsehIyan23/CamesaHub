import type { ReactNode } from "react";
import { Routes, Route, Navigate, Outlet, Link } from "react-router-dom";
import { isAuthed } from "@/lib/auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { EmptyState } from "@/components/states/States";
import { buttonClasses } from "@/components/ui/Button";
import { HomePage } from "@/pages/HomePage";
import { BrowsePage } from "@/pages/BrowsePage";
import { SubjectPage } from "@/pages/SubjectPage";
import { TopicPage } from "@/pages/TopicPage";
import { FileViewPage } from "@/pages/FileViewPage";
import { SearchPage } from "@/pages/SearchPage";
import { SubmitPage } from "@/pages/SubmitPage";
import { LoginPage } from "@/pages/admin/LoginPage";
import { DashboardPage } from "@/pages/admin/DashboardPage";

function AdminLayout() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[640px] px-5 py-5 md:max-w-xl md:px-8">
      <Outlet />
    </div>
  );
}

function RequireAdmin({ children }: { children: ReactNode }) {
  if (!isAuthed()) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <EmptyState
        title="Page not found"
        description="That page doesn't exist or has moved."
        action={
          <Link to="/" className={buttonClasses("primary")}>
            Back to home
          </Link>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="browse" element={<BrowsePage />} />
        <Route path="subjects/:subjectId" element={<SubjectPage />} />
        <Route path="topics/:topicId" element={<TopicPage />} />
        <Route path="files/:fileId" element={<FileViewPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="submit" element={<SubmitPage />} />
      </Route>

      <Route path="admin/login" element={<LoginPage />} />
      <Route element={<AdminLayout />}>
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <DashboardPage />
            </RequireAdmin>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
