import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, Menu, Terminal, X } from "lucide-react";
import { PROFILE } from "../../data/profile";
import { useActiveSection } from "../../hooks/useActiveSection";
import type { ThemeMode } from "../../types/portfolio";
import { ThemeToggle } from "./ThemeToggle";

const NAV_SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
] as const;

const SECTION_IDS = NAV_SECTIONS.map((s) => s.id);

interface NavbarProps {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
}

export function Navbar({ theme, setTheme }: NavbarProps) {
  const [openRouteKey, setOpenRouteKey] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const routeKey = `${location.pathname}${location.hash}`;
  const menuOpen = openRouteKey === routeKey;
  const activeSection = useActiveSection(SECTION_IDS, isHome);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenRouteKey(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleSectionNav = (sectionId: string) => {
    setOpenRouteKey(null);
    if (isHome) {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `#${sectionId}`);
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/95 dark:bg-navy-950/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="/#home"
          onClick={(e) => {
            e.preventDefault();
            handleSectionNav("home");
          }}
          className="inline-flex items-center gap-2 font-display font-bold text-base sm:text-lg text-navy-900 dark:text-white shrink-0"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 dark:bg-brand-600 text-white">
            <Terminal size={16} aria-hidden="true" />
          </span>
          <span>Kirusigan</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_SECTIONS.map((item) => {
            const active = isHome ? activeSection === item.id : item.id === "projects" && location.pathname.startsWith("/projects");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSectionNav(item.id)}
                aria-current={active ? "page" : undefined}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-600 dark:text-teal-400 bg-brand-50/80 dark:bg-navy-800"
                    : "text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-navy-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle theme={theme} setTheme={setTheme} compact />
          </div>

          <a
            href={PROFILE.cvPath}
            download={PROFILE.cvFileName}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-navy-900 dark:bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:hover:bg-brand-500 transition-colors min-h-[38px]"
          >
            <Download size={14} aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <button
            type="button"
            onClick={() => setOpenRouteKey(menuOpen ? null : routeKey)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800"
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 px-4 py-4 space-y-3"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1">
            {NAV_SECTIONS.map((item) => {
              const active = isHome ? activeSection === item.id : item.id === "projects" && location.pathname.startsWith("/projects");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionNav(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] transition-colors ${
                    active
                      ? "bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <ThemeToggle theme={theme} setTheme={setTheme} />
            <a
              href={PROFILE.cvPath}
              download={PROFILE.cvFileName}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 dark:bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]"
            >
              <Download size={16} aria-hidden="true" />
              <span>Download CV</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
