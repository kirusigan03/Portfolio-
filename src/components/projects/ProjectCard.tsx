import { ArrowRight, ExternalLink, Github } from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "../../types/portfolio";
import { ArchitecturePreview } from "./ArchitecturePreview";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const primaryShot = project.screenshots[0];

  return (
    <article className="surface-card flex flex-col overflow-hidden hover:border-brand-500/60 dark:hover:border-teal-500/50 transition-colors">
      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-navy-950 border-b border-slate-200/80 dark:border-slate-800">
        {primaryShot ? (
          <img
            src={primaryShot.src}
            alt={primaryShot.alt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full ${
              primaryShot.isMobile
                ? "object-contain bg-slate-100 dark:bg-navy-950 p-2"
                : "object-cover object-top"
            }`}
          />
        ) : (
          <ArchitecturePreview
            title={project.title}
            layers={project.architecture.layers}
            compact
          />
        )}
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-brand-50 dark:bg-navy-800 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-teal-300">
            {project.primaryCategory}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {project.teamType}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-navy-900 dark:text-white leading-snug">
          <Link
            to={`/projects/${project.slug}`}
            className="hover:text-brand-600 dark:hover:text-teal-400 transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
          {project.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 6).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {tech}
            </span>
          ))}
          {project.techStack.length > 6 && (
            <span className="rounded-md bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              +{project.techStack.length - 6} more
            </span>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-teal-400 py-1.5"
            >
              <Github size={14} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-400 hover:underline py-1.5"
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
          </div>

          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 dark:bg-brand-600 hover:bg-navy-800 dark:hover:bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors min-h-[38px]"
          >
            <span>View Details</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
