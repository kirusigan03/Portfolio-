import { useState, type FormEvent } from "react";
import { AlertCircle, Check, Copy, Download, Github, Linkedin, Loader2, Mail, Phone, Send } from "lucide-react";
import { PROFILE } from "../../data/profile";
import {
  sendContactMessage,
  validateContactDraft,
  type ContactDraft,
  type ContactValidationErrors,
} from "../../services/contactService";
import { SectionHeader } from "../ui/SectionHeader";

const INITIAL_DRAFT: ContactDraft = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactSection() {
  const [draft, setDraft] = useState<ContactDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [copied, setCopied] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback: user can click mailto link directly
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitState === "submitting") return;

    const validationErrors = validateContactDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setSubmitState("idle");
      setStatusMessage(null);
      return;
    }

    setSubmitState("submitting");
    setStatusMessage(null);
    try {
      const msg = await sendContactMessage(draft);
      setSubmitState("success");
      setStatusMessage(msg);
      setDraft(INITIAL_DRAFT);
      setErrors({});
    } catch (err) {
      setSubmitState("error");
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Could not deliver your message right now. Please try again or email directly."
      );
    }
  };

  return (
    <section id="contact" className="py-14 sm:py-16 bg-slate-50/40 dark:bg-navy-900/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Contact"
          title="Let's connect regarding Software Engineering & DevOps internships"
          description="Reach out directly via email, LinkedIn, or GitHub, or compose a message below to open in your default email application."
        />

        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 items-start">
          <div className="space-y-4">
            <div className="surface-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                    <Mail size={18} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-sm font-semibold text-navy-900 dark:text-white hover:text-brand-600 dark:hover:text-teal-400 break-all"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 min-h-[36px]"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-teal-600 dark:text-teal-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                  <Phone size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone</p>
                  <a
                    href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
                    className="text-sm font-semibold text-navy-900 dark:text-white hover:text-brand-600 dark:hover:text-teal-400"
                  >
                    {PROFILE.phone}
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-navy-900 dark:text-white hover:bg-slate-100 dark:hover:bg-navy-800 min-h-[42px]"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>{PROFILE.githubHandle}</span>
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-semibold text-navy-900 dark:text-white hover:bg-slate-100 dark:hover:bg-navy-800 min-h-[42px]"
                >
                  <Linkedin size={15} aria-hidden="true" />
                  <span>LinkedIn Profile</span>
                </a>
              </div>
            </div>

            <div className="surface-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-navy-900 dark:text-white">
                  Curriculum Vitae
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Latest Software Engineering resume (PDF).
                </p>
              </div>
              <a
                href={PROFILE.cvPath}
                download={PROFILE.cvFileName}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 dark:bg-brand-600 hover:bg-navy-800 dark:hover:bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white min-h-[42px] shrink-0"
              >
                <Download size={15} aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            aria-label="Email message composer"
            className="surface-card p-5 sm:p-7 space-y-4"
          >
            <div>
              <h3 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white">
                Send a Message
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Delivered directly to{" "}
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="font-medium text-navy-900 dark:text-slate-200 hover:underline"
                >
                  {PROFILE.email}
                </a>
                .
              </p>
            </div>

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={draft.website ?? ""}
              onChange={(e) => setDraft({ ...draft, website: e.target.value })}
              className="hidden"
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Perera"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 px-3.5 py-2.5 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none"
                />
                {errors.name && (
                  <p id="contact-name-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="jane@company.com"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 px-3.5 py-2.5 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none"
                />
                {errors.email && (
                  <p id="contact-email-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Software Engineering / DevOps Internship Inquiry"
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 px-3.5 py-2.5 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none"
              />
              {errors.subject && (
                <p id="contact-subject-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.subject}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                placeholder="Share details about the internship role, team, or project..."
                value={draft.message}
                onChange={(e) => setDraft({ ...draft, message: e.target.value })}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 px-3.5 py-2.5 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none"
              />
              {errors.message && (
                <p id="contact-message-error" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitState === "submitting"}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              {submitState === "submitting" ? (
                <>
                  <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>Sending Message…</span>
                </>
              ) : (
                <>
                  <Send size={15} aria-hidden="true" />
                  <span>Send Message</span>
                </>
              )}
            </button>

            {submitState === "success" && statusMessage && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 px-3.5 py-2.5 text-xs text-teal-800 dark:text-teal-200"
              >
                <Check size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}

            {submitState === "error" && statusMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p>{statusMessage}</p>
                  <p>
                    You can also{" "}
                    <a href={`mailto:${PROFILE.email}`} className="underline font-semibold">
                      email {PROFILE.email} directly
                    </a>
                    .
                  </p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
