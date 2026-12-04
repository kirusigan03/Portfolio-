import { Download, Github, Linkedin, Mail, Phone } from "lucide-react";
import { PROFILE } from "../../data/profile";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display font-bold text-navy-900 dark:text-white">
            {PROFILE.fullName}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {PROFILE.title} · {PROFILE.university}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-600 dark:text-slate-300">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
          >
            <Mail size={15} aria-hidden="true" />
            <span>{PROFILE.email}</span>
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
          >
            <Github size={15} aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
          >
            <Linkedin size={15} aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-teal-400 transition-colors py-1"
          >
            <Phone size={15} aria-hidden="true" />
            <span>{PROFILE.phone}</span>
          </a>
          <a
            href={PROFILE.cvPath}
            download={PROFILE.cvFileName}
            className="inline-flex items-center gap-1.5 font-medium text-brand-600 dark:text-teal-400 hover:underline py-1"
          >
            <Download size={15} aria-hidden="true" />
            <span>CV</span>
          </a>
        </div>
      </div>

      <div className="border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>© {new Date().getFullYear()} {PROFILE.fullName}. All rights reserved.</span>
          <span>Built with React, TypeScript, Vite &amp; Tailwind CSS.</span>
        </div>
      </div>
    </footer>
  );
}
