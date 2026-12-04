import { ArrowRight, Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { PROFILE } from "../../data/profile";

export function HeroSection() {
  return (
    <section
      id="home"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-slate-50/70 to-white dark:from-navy-900/50 dark:to-navy-950"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid lg:grid-cols-[1.25fr_0.75fr] gap-10 lg:gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
            <span className="h-2 w-2 rounded-full bg-teal-500" aria-hidden="true" />
            <span>{PROFILE.availabilityLabel}</span>
          </div>

          <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold text-navy-900 dark:text-white leading-[1.12]">
            {PROFILE.fullName}
          </h1>

          <p className="mt-2.5 text-lg sm:text-xl font-semibold text-brand-600 dark:text-sky-400">
            {PROFILE.title}
          </p>

          <p className="mt-2 text-sm sm:text-base font-medium text-slate-700 dark:text-slate-300">
            {PROFILE.degree} · {PROFILE.university}
          </p>

          <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {PROFILE.heroSummary}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <span>Explore Projects</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>

            <a
              href={PROFILE.cvPath}
              download={PROFILE.cvFileName}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 hover:bg-slate-50 dark:hover:bg-navy-800 px-5 py-2.5 text-sm font-semibold text-navy-900 dark:text-white transition-colors min-h-[44px]"
            >
              <Download size={16} aria-hidden="true" />
              <span>Download CV</span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors min-h-[44px]"
            >
              <Mail size={16} aria-hidden="true" />
              <span>Contact</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
            >
              <Github size={16} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
            >
              <Linkedin size={16} aria-hidden="true" />
              <span>LinkedIn</span>
            </a>

            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <MapPin size={15} aria-hidden="true" />
              <span>{PROFILE.location}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center lg:items-end">
          <div className="relative w-52 h-52 sm:w-64 sm:h-64 lg:w-72 lg:h-72 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md bg-slate-100 dark:bg-navy-900">
            <img
              src={PROFILE.profileImage}
              alt={`${PROFILE.fullName}, ${PROFILE.title}`}
              width={700}
              height={933}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-[50%_20%]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
