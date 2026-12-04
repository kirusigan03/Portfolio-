import { useMemo, useState } from "react";
import { PROJECTS, PROJECT_CATEGORIES } from "../../data/projects";
import type { ProjectCategory } from "../../types/portfolio";
import { SectionHeader } from "../ui/SectionHeader";
import { ProjectCard } from "../projects/ProjectCard";

export function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProjectCategory>("All");

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  return (
    <section id="projects" className="py-14 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-navy-900/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Selected Projects"
          title="Systems, applications, and engineering case studies"
          description="Verified academic and personal projects spanning microservices, full-stack web apps, mobile development, networking, AI integration, and DevOps."
        />

        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-2 mb-8"
        >
          {PROJECT_CATEGORIES.map((category) => {
            const count =
              category === "All"
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.categories.includes(category)).length;
            const active = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors min-h-[40px] ${
                  active
                    ? "bg-navy-900 dark:bg-brand-600 text-white"
                    : "bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500/60"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
