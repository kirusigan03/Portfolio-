import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../../types/portfolio";

interface ThemeToggleProps {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  compact?: boolean;
}

const OPTIONS: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "system", label: "System", Icon: Monitor },
];

export function ThemeToggle({ theme, setTheme, compact = false }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-navy-800 p-0.5"
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
              active
                ? "bg-white dark:bg-navy-950 text-navy-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white"
            }`}
          >
            <Icon size={14} aria-hidden="true" />
            {!compact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
