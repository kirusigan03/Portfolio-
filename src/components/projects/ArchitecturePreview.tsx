import { Layers } from "lucide-react";
import type { ArchitectureLayer } from "../../types/portfolio";

interface ArchitecturePreviewProps {
  title: string;
  layers: ArchitectureLayer[];
  compact?: boolean;
}

export function ArchitecturePreview({
  title,
  layers,
  compact = false,
}: ArchitecturePreviewProps) {
  return (
    <div
      className={`w-full bg-slate-50 dark:bg-navy-950/90 border border-slate-200 dark:border-slate-800 ${
        compact ? "h-full p-4 flex flex-col justify-between" : "rounded-xl p-5 sm:p-6"
      }`}
      aria-label={`${title} architecture diagram`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:text-teal-400">
          <Layers size={13} aria-hidden="true" />
          System Architecture Diagram
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {layers.length} Layers
        </span>
      </div>

      <div className={`grid gap-2 ${compact ? "grid-cols-1" : "sm:grid-cols-3 gap-4"}`}>
        {layers.map((layer, index) => (
          <div
            key={layer.layer}
            className="rounded-lg bg-white dark:bg-navy-900 border border-slate-200/90 dark:border-slate-700/80 p-2.5 sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-navy-900 dark:text-white truncate">
                {index + 1}. {layer.layer}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {layer.components.slice(0, compact ? 3 : 6).map((comp) => (
                <span
                  key={comp}
                  className="inline-block rounded bg-slate-100 dark:bg-navy-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-300"
                >
                  {comp}
                </span>
              ))}
            </div>
            {!compact && (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {layer.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
