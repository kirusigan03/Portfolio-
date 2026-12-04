import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FlaskConical,
  Github,
  Info,
  Lock,
  ShieldCheck,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { ArchitecturePreview } from "../components/projects/ArchitecturePreview";
import { getProjectBySlug, PROJECTS } from "../data/projects";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { getProjectStructuredData } from "../utils/seo";

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = getProjectBySlug(slug);
  const [lightboxState, setLightboxState] = useState<{ slug: string; idx: number } | null>(null);
  const lightboxIdx = lightboxState && lightboxState.slug === slug ? lightboxState.idx : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [slug]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxState(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

  const structuredData = useMemo(
    () => (project ? getProjectStructuredData(project) : undefined),
    [project]
  );

  useDocumentMeta({
    title: project
      ? `${project.title} | Kirusigan Thevarasa`
      : "Project Not Found | Kirusigan Thevarasa",
    description: project
      ? project.shortDescription
      : "The requested project case study could not be found.",
    canonicalPath: project ? `/projects/${project.slug}` : "/projects",
    ogType: "article",
    structuredData,
  });

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
          Project Not Found
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          The project you requested does not exist or may have been moved.
        </p>
        <Link
          to="/#projects"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to All Projects</span>
        </Link>
      </div>
    );
  }

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIdx > 0 ? PROJECTS[currentIdx - 1] : null;
  const nextProject = currentIdx < PROJECTS.length - 1 ? PROJECTS[currentIdx + 1] : null;
  const activeLightbox = lightboxIdx !== null ? project.screenshots[lightboxIdx] : null;

  return (
    <article className="py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Breadcrumb + Header */}
        <header className="space-y-5 pb-8 border-b border-slate-200 dark:border-slate-800">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-600 dark:text-teal-400 hover:underline py-1"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {project.categories.map((cat) => (
              <span
                key={cat}
                className="rounded-md bg-brand-50 dark:bg-navy-800 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-teal-300"
              >
                {cat}
              </span>
            ))}
            <span className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {project.teamType}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-4xl font-bold text-navy-900 dark:text-white leading-tight">
              {project.title}
            </h1>
            <p className="mt-2 text-base sm:text-lg font-medium text-slate-600 dark:text-slate-300">
              {project.subtitle}
            </p>
          </div>

          {project.teamScopeNote && (
            <div className="rounded-lg border border-brand-200 dark:border-slate-700 bg-brand-50/60 dark:bg-navy-900 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <Info size={16} className="text-brand-600 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{project.teamScopeNote}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 dark:bg-brand-600 hover:bg-navy-800 dark:hover:bg-brand-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white min-h-[44px]"
            >
              <Github size={16} aria-hidden="true" />
              <span>GitHub Repository</span>
            </a>

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-teal-600/40 bg-teal-500/10 hover:bg-teal-500/20 px-4 py-2.5 text-xs sm:text-sm font-semibold text-teal-800 dark:text-teal-300 min-h-[44px]"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Live Demonstration</span>
              </a>
            )}

            {project.releaseUrl && (
              <a
                href={project.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-navy-800 px-4 py-2.5 text-xs sm:text-sm font-semibold text-navy-900 dark:text-white min-h-[44px]"
              >
                <Download size={16} aria-hidden="true" />
                <span>Release APK</span>
              </a>
            )}
          </div>
        </header>

        {/* Screenshots */}
        <section aria-labelledby="screenshots-heading" className="space-y-4">
          <h2 id="screenshots-heading" className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
            {project.screenshots.length > 0 ? "Application Screenshots" : "Architecture Preview"}
          </h2>

          {project.screenshots.length > 0 ? (
            <div
              className={`grid gap-4 ${
                project.screenshots.some((s) => s.isMobile)
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              {project.screenshots.map((shot, idx) => (
                <figure key={shot.caption} className="surface-card overflow-hidden">
                    <button
                    type="button"
                    onClick={() => slug && setLightboxState({ slug, idx })}
                    className="block w-full text-left focus:outline-none group"
                    aria-label={`Enlarge screenshot: ${shot.caption}`}
                  >
                    <div
                      className={`overflow-hidden bg-slate-100 dark:bg-navy-950 ${
                        shot.isMobile ? "aspect-[9/19]" : "aspect-[16/9]"
                      }`}
                    >
                      <img
                        src={shot.src}
                        alt={shot.alt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        decoding="async"
                        className="w-full h-full object-cover object-top group-hover:scale-[1.01] transition-transform"
                      />
                    </div>
                  </button>
                  <figcaption className="px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800">
                    {shot.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {project.architecturePreviewNote && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {project.architecturePreviewNote}
                </p>
              )}
              <ArchitecturePreview
                title={project.title}
                layers={project.architecture.layers}
              />
            </div>
          )}
        </section>

        {/* Overview */}
        <section aria-labelledby="overview-heading" className="space-y-3">
          <h2 id="overview-heading" className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
            Project Overview
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.overview}
          </p>
        </section>

        {/* Problem & Solution */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="surface-card p-5 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white">
              Problem Statement
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {project.problemStatement}
            </p>
          </div>
          <div className="surface-card p-5 sm:p-6">
            <h2 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white">
              Proposed Solution
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {project.proposedSolution}
            </p>
          </div>
        </section>

        {/* Individual Contributions (Distinct Callout) */}
        <section
          aria-labelledby="contributions-heading"
          className="rounded-xl border-2 border-brand-500/40 dark:border-teal-500/40 bg-brand-50/40 dark:bg-navy-900 p-5 sm:p-7"
        >
          <div className="flex items-center gap-2.5">
            <UserCheck size={20} className="text-brand-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <h2 id="contributions-heading" className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
              My Individual Contributions
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-200">
            {project.individualContributions.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  size={16}
                  className="text-brand-600 dark:text-teal-400 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Main Features + Complete Tech Stack */}
        <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6">
          <div className="surface-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">
              Main Features
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {project.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-teal-400 shrink-0" aria-hidden="true" />
                  <span className="leading-relaxed">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">
              Complete Technology Stack
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs font-semibold text-navy-900 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* System Architecture */}
        <section aria-labelledby="architecture-heading" className="space-y-4">
          <h2 id="architecture-heading" className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
            System Architecture
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.architecture.summary}
          </p>

          <div className="surface-subtle p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Communication &amp; Data Flow Patterns
            </p>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {project.architecture.communicationPatterns.map((pattern) => (
                <li key={pattern} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-500 shrink-0" aria-hidden="true" />
                  <span>{pattern}</span>
                </li>
              ))}
            </ul>
          </div>

          <ArchitecturePreview
            title={project.title}
            layers={project.architecture.layers}
          />
        </section>

        {/* Technical Challenges & Solutions */}
        <section aria-labelledby="challenges-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Wrench size={18} className="text-brand-600 dark:text-teal-400" aria-hidden="true" />
            <h2 id="challenges-heading" className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white">
              Technical Challenges &amp; Solutions
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {project.challenges.map((item) => (
              <div key={item.challenge} className="surface-card p-5 space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Challenge
                  </p>
                  <p className="mt-1 text-sm font-medium text-navy-900 dark:text-white leading-relaxed">
                    {item.challenge}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    Solution
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.solution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security + Testing */}
        <section className="grid md:grid-cols-2 gap-5">
          <div className="surface-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-brand-600 dark:text-teal-400" aria-hidden="true" />
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Security Implementation
              </h2>
            </div>
            <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {project.securityImplementation.map((sec) => (
                <li key={sec} className="flex items-start gap-2">
                  <Lock size={14} className="text-slate-400 shrink-0 mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{sec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FlaskConical size={18} className="text-brand-600 dark:text-teal-400" aria-hidden="true" />
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Testing &amp; Validation
              </h2>
            </div>
            <ul className="mt-3.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {project.testingAndValidation.map((testItem) => (
                <li key={testItem} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-teal-600 dark:text-teal-400 shrink-0 mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{testItem}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <nav
          aria-label="Adjacent project navigation"
          className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
        >
          {prevProject ? (
            <Link
              to={`/projects/${prevProject.slug}`}
              className="surface-card px-4 py-3 hover:border-brand-500/60 flex items-center gap-3 text-left"
            >
              <ArrowLeft size={16} className="text-brand-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Previous Project
                </p>
                <p className="text-sm font-bold text-navy-900 dark:text-white">
                  {prevProject.title.split("–")[0].trim()}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              to={`/projects/${nextProject.slug}`}
              className="surface-card px-4 py-3 hover:border-brand-500/60 flex items-center justify-end gap-3 text-right"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Next Project
                </p>
                <p className="text-sm font-bold text-navy-900 dark:text-white">
                  {nextProject.title.split("–")[0].trim()}
                </p>
              </div>
              <ArrowRight size={16} className="text-brand-600 dark:text-teal-400 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </div>

      {/* Screenshot Lightbox */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.caption}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setLightboxState(null)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxState(null)}
              aria-label="Close screenshot preview"
              className="self-end inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white border border-slate-700"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <img
              src={activeLightbox.src}
              alt={activeLightbox.alt}
              className="max-h-[78vh] w-auto rounded-lg border border-slate-700 object-contain"
            />
            <p className="text-xs sm:text-sm text-slate-200 text-center">
              {activeLightbox.caption}
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
