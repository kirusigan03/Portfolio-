import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, GraduationCap } from "lucide-react";
import { EDUCATION } from "../../data/education";
import { PROJECTS } from "../../data/projects";
import { SectionHeader } from "../ui/SectionHeader";

const PROJECT_MAP = new Map(PROJECTS.map((p) => [p.slug, p.title.split("–")[0].trim()]));

export function EducationSection() {
  const [modulesOpen, setModulesOpen] = useState(true);

  return (
    <section id="education" className="py-14 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-navy-900/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Education"
          title="Academic foundation in Information Technology"
        />

        <div className="space-y-6">
          {EDUCATION.map((entry) => (
            <article key={entry.id} className="surface-card p-5 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                    <GraduationCap size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
                      {entry.degree}
                    </h3>
                    <p className="mt-0.5 text-sm font-semibold text-brand-600 dark:text-teal-400">
                      {entry.institution} · {entry.location}
                    </p>
                  </div>
                </div>

                <span className="inline-flex self-start rounded-md bg-slate-100 dark:bg-navy-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {entry.period}
                </span>
              </div>

              <ul className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {entry.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-500 shrink-0" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              {entry.academicProjectSlugs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Academic Projects:
                  </span>
                  {entry.academicProjectSlugs.map((slug) => (
                    <Link
                      key={slug}
                      to={`/projects/${slug}`}
                      className="rounded-md bg-brand-50 dark:bg-navy-800 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-teal-300 hover:underline"
                    >
                      {PROJECT_MAP.get(slug) ?? slug}
                    </Link>
                  ))}
                </div>
              )}

              {entry.modulesByGroup && entry.modulesByGroup.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setModulesOpen((prev) => !prev)}
                    aria-expanded={modulesOpen}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-navy-900 dark:text-white hover:text-brand-600 dark:hover:text-teal-400 py-1"
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    <span>Relevant Academic Modules (Semesters 1–5)</span>
                    {modulesOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {modulesOpen && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {entry.modulesByGroup.map((group) => (
                        <div key={group.group} className="surface-subtle p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-teal-400">
                            {group.group}
                          </h4>
                          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                            {group.modules.map((mod) => (
                              <li key={mod.code} className="flex items-baseline gap-2">
                                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                                  {mod.code}
                                </span>
                                <span>{mod.name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
