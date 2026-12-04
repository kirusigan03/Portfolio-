interface PortiqLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original geometric PQ monogram + subtle intelligence node mark for PortIQ.
 * Designed in the portfolio's navy, brand blue, and teal accent palette.
 */
export function PortiqLogo({ size = 24, className = "" }: PortiqLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" rx="10" className="fill-navy-900 dark:fill-navy-800" />
      <rect
        x="2.75"
        y="2.75"
        width="34.5"
        height="34.5"
        rx="9.25"
        className="stroke-brand-500/50 dark:stroke-teal-400/40"
        strokeWidth="1.5"
      />
      {/* Stylized P / Q monogram */}
      <path
        d="M12.5 28V12.5H20.5C24.09 12.5 26.5 14.74 26.5 18C26.5 21.26 24.09 23.5 20.5 23.5H16"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Q tail & knowledge node */}
      <path
        d="M22 23.5L26.5 28"
        stroke="#2DD4BF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Subtle intelligence sparkle node */}
      <circle cx="28.5" cy="12" r="2.6" fill="#2DD4BF" />
      <circle cx="19.8" cy="18" r="1.6" fill="#60A5FA" />
    </svg>
  );
}
