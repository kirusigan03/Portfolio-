interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: SectionHeaderProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";
  return (
    <div className={`max-w-2xl mb-10 ${alignment}`}>
      <p className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-teal-400">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
