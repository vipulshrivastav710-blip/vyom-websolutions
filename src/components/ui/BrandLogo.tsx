import Link from "next/link";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "dark",
  compact = false,
  className = "",
}: BrandLogoProps) {
  const titleColor = variant === "dark" ? "text-white" : "text-navy-950";
  const subColor = variant === "dark" ? "text-cyan-accent" : "text-electric-600";

  return (
    <Link
      href="/"
      aria-label="VYOM Websolutions home"
      className={`group inline-flex items-center gap-3 focus-ring rounded-xl ${className}`}
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy-950 ring-1 ring-white/15 shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          viewBox="0 0 64 64"
          className="h-9 w-9"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="vyomMarkGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <path
            d="M16 19L32 47L48 19"
            stroke="url(#vyomMarkGrad)"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 19L32 33L40 19"
            stroke="#22D3EE"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="18" r="2.8" fill="#22D3EE" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-[15px] font-bold tracking-[0.16em] ${titleColor}`}
          >
            VYOM
          </span>
          <span
            className={`mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.22em] ${subColor}`}
          >
            Websolutions
          </span>
        </span>
      )}
    </Link>
  );
}
