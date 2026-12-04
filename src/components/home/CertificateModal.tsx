import { useEffect } from "react";
import { ExternalLink, FileText, X } from "lucide-react";
import type { Certification } from "../../types/portfolio";

interface CertificateModalProps {
  certification: Certification | null;
  onClose: () => void;
}

export function CertificateModal({ certification, onClose }: CertificateModalProps) {
  useEffect(() => {
    if (!certification) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [certification, onClose]);

  if (!certification) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h3
              id="certificate-modal-title"
              className="text-base sm:text-lg font-bold text-navy-900 dark:text-white"
            >
              {certification.title}
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {certification.issuer}
              {certification.platform && certification.platform !== certification.issuer
                ? ` · ${certification.platform}`
                : ""}{" "}
              · {certification.issueDate}
              {certification.credentialId ? ` · ID: ${certification.credentialId}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-50 dark:bg-navy-950 flex items-center justify-center">
          {certification.previewImage ? (
            <img
              src={certification.previewImage}
              alt={`${certification.title} certificate from ${certification.issuer}`}
              className="max-h-[65vh] w-auto rounded-lg border border-slate-200 dark:border-slate-800 object-contain"
            />
          ) : certification.pdfUrl ? (
            <iframe
              src={`${certification.pdfUrl}#view=FitH`}
              title={`${certification.title} certificate PDF`}
              className="w-full h-[62vh] rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
            />
          ) : null}
        </div>

        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-navy-900">
          <div className="flex flex-wrap gap-1.5">
            {certification.skills.map((skill) => (
              <span
                key={skill}
                className="rounded bg-slate-100 dark:bg-navy-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            {certification.previewImage && !certification.pdfUrl && (
              <a
                href={certification.previewImage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-navy-900 dark:text-white hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span>Open Full Image</span>
              </a>
            )}
            {certification.pdfUrl && (
              <a
                href={certification.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-navy-900 dark:text-white hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                <FileText size={14} aria-hidden="true" />
                <span>Open PDF</span>
              </a>
            )}
            {certification.verificationUrl && (
              <a
                href={certification.verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 px-3.5 py-2 text-white"
              >
                <span>Verify Credential</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
