import { lazy, Suspense, type ReactNode } from "react";
import type { ThemeMode } from "../types/portfolio";
import { Footer } from "../components/common/Footer";
import { Navbar } from "../components/common/Navbar";

const PortiqAssistant = lazy(() => import("../components/portiq/PortiqAssistant"));

interface MainLayoutProps {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  children: ReactNode;
}

export function MainLayout({ theme, setTheme, children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-navy-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar theme={theme} setTheme={setTheme} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <PortiqAssistant />
      </Suspense>
    </div>
  );
}
