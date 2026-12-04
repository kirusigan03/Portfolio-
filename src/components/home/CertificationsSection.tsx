import { useState } from "react";
import { Award, ExternalLink, Eye } from "lucide-react";
import { CERTIFICATIONS } from "../../data/certifications";
import type { Certification } from "../../types/portfolio";
import { SectionHeader } from "../ui/SectionHeader";
import { TechIcon } from "../ui/TechIcon";
import { CertificateModal } from "./CertificateModal";

export function CertificationsSection() {
  const [activeCert, setActiveCert] = useState<Certification | null>(null);

  return (
    <section id="certifications" className="py-14 sm:py-16 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Certifications"
          title="Verified credentials and technical coursework"
          description="View available certificates directly inside the portfolio or open official verification links."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CERTIFICATIONS.map((cert) => {
            const hasPreview = Boolean(cert.previewImage || cert.pdfUrl);

            return (
              <article key={cert.id} className="surface-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                      <TechIcon iconKey={cert.iconKey} size={18} />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-navy-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <Award size={12} aria-hidden="true" />
                      {cert.issueDate}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white leading-snug">
                    {cert.title}
                  </h3>

                  <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                    {cert.issuer}
                    {cert.platform && cert.platform !== cert.issuer ? ` · ${cert.platform}` : ""}
                  </p>

                  {cert.credentialId && (
                    <p className="mt-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                      Credential ID: {cert.credentialId}
                    </p>
                  )}

                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {cert.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {(hasPreview || cert.verificationUrl) && (
                  <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                    {hasPreview && (
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 dark:bg-brand-600 hover:bg-navy-800 dark:hover:bg-brand-500 px-3 py-2 text-xs font-semibold text-white transition-colors min-h-[38px]"
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>View Certificate</span>
                      </button>
                    )}

                    {cert.verificationUrl && (
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-navy-800 px-3 py-2 text-xs font-semibold text-navy-900 dark:text-white transition-colors min-h-[38px]"
                      >
                        <span>Verify</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <CertificateModal
        certification={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </section>
  );
}
