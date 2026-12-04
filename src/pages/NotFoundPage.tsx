import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export default function NotFoundPage() {
  useDocumentMeta({
    title: "Page Not Found | Kirusigan Thevarasa",
    description: "The requested page could not be found.",
    canonicalPath: "/404",
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-teal-400">
        404
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
        The page you are looking for does not exist. Return to the portfolio home page to explore projects and skills.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Return Home</span>
      </Link>
    </div>
  );
}
