import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "../../data/projects";
import { SKILL_CATEGORIES } from "../../data/skills";
import type { SkillItem, SkillProficiency } from "../../types/portfolio";
import { SectionHeader } from "../ui/SectionHeader";
import { TechIcon } from "../ui/TechIcon";

const PROJECT_TITLE_MAP = new Map(PROJECTS.map((p) => [p.slug, p.title.split("–")[0].trim()]));

export function SkillsSection() {
  const [filter, setFilter] = useState<"all" | SkillProficiency>("all");
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const filterItems = (items: SkillItem[]) => {
    if (filter === "all") return items;
    return items.filter((item) => item.status === filter);
  };

  return (
    <section id="skills" className="py-14 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <SectionHeader
            eyebrow="Technical Skills"
            title="Verified engineering stack across projects and DevOps tooling"
            description="Technologies applied in shipped projects are clearly distinguished from skills currently being deepened. Select any skill to view related projects."
          />

          <div
            role="group"
            aria-label="Filter skills by experience level"
            className="inline-flex flex-wrap items-center gap-1.5 self-start md:self-auto mb-2"
          >
            {(
              [
                { id: "all", label: "All Skills" },
                { id: "project-proven", label: "Used in Projects" },
                { id: "learning", label: "Currently Learning" },
              ] as const
            ).map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors min-h-[36px] ${
                    active
                      ? "bg-navy-900 dark:bg-brand-600 text-white"
                      : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-300 hover:border-brand-500/50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SKILL_CATEGORIES.map((category) => {
            const visibleItems = filterItems(category.items);
            if (visibleItems.length === 0) return null;

            const activeSkill = visibleItems.find((item) => item.id === selectedSkillId);

            return (
              <div key={category.id} className="surface-card p-5 sm:p-6 flex flex-col">
                <h3 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white">
                  {category.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {category.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {visibleItems.map((skill) => {
                    const isSelected = selectedSkillId === skill.id;
                    const hasContext = skill.projectSlugs.length > 0 || Boolean(skill.note);

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() =>
                          hasContext
                            ? setSelectedSkillId(isSelected ? null : skill.id)
                            : undefined
                        }
                        aria-expanded={hasContext ? isSelected : undefined}
                        className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
                          isSelected
                            ? "border-brand-600 dark:border-teal-400 bg-brand-50 dark:bg-navy-800 text-brand-700 dark:text-teal-300"
                            : "border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-navy-800/60 text-slate-800 dark:text-slate-200 hover:border-brand-500/50"
                        }`}
                      >
                        <TechIcon
                          iconKey={skill.iconKey}
                          size={14}
                          className="text-brand-600 dark:text-teal-400"
                        />
                        <span>{skill.name}</span>
                        {skill.status === "learning" && (
                          <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                            Learning
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {activeSkill && (
                  <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                    {activeSkill.note && (
                      <p className="text-slate-600 dark:text-slate-300 mb-2">
                        {activeSkill.note}
                      </p>
                    )}
                    {activeSkill.projectSlugs.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">
                          Used in:
                        </span>
                        {activeSkill.projectSlugs.map((slug) => (
                          <Link
                            key={slug}
                            to={`/projects/${slug}`}
                            className="inline-flex items-center gap-1 rounded-md bg-brand-50 dark:bg-navy-800 px-2 py-1 font-semibold text-brand-700 dark:text-teal-300 hover:underline"
                          >
                            <span>{PROJECT_TITLE_MAP.get(slug) ?? slug}</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
