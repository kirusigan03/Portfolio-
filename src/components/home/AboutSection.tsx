import { Award, Cpu, Layers, Server, Workflow } from "lucide-react";
import { PROFILE } from "../../data/profile";
import { SectionHeader } from "../ui/SectionHeader";

const FOCUS_ICONS = [Layers, Server, Workflow, Cpu] as const;

export function AboutSection() {
  return (
    <section id="about" className="py-14 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="About Me"
          title="Engineering across full-stack applications, distributed backends, and DevOps"
        />

        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-10 items-start">
          <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {PROFILE.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}

            <div className="pt-3 grid sm:grid-cols-2 gap-3">
              {PROFILE.activities.map((act) => (
                <div key={act.id} className="surface-subtle p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-teal-400">
                    <Award size={14} aria-hidden="true" />
                    <span>{act.organization}</span>
                  </div>
                  <h3 className="mt-1 font-semibold text-sm text-navy-900 dark:text-white">
                    {act.role}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {act.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
            {PROFILE.focusAreas.map((area, index) => {
              const Icon = FOCUS_ICONS[index % FOCUS_ICONS.length];
              return (
                <div key={area.title} className="surface-card p-4 sm:p-5 flex items-start gap-3.5">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-navy-900 dark:text-white">
                      {area.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {area.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
