import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useTheme } from "./hooks/useTheme";
import { MainLayout } from "./layouts/MainLayout";
import { HomePage } from "./pages/HomePage";

const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function PageFallback() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="animate-pulse space-y-4">
        <div className="h-4 w-28 rounded bg-slate-200 dark:bg-navy-800" />
        <div className="h-9 w-2/3 rounded bg-slate-200 dark:bg-navy-800" />
        <div className="h-64 w-full rounded-xl bg-slate-100 dark:bg-navy-900" />
      </div>
    </div>
  );
}

export function AppRoutes() {
  const [theme, setTheme] = useTheme();

  return (
    <MainLayout theme={theme} setTheme={setTheme}>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </MainLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
