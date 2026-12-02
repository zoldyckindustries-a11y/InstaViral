import { BRAND } from "@/lib/brand";

export function BrandHexMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#instaflash-dark-badge)" />
      <path
        d="M17.4 7.5L11.2 16.5H15.8L14.5 24.5L20.8 15.5H16.2L17.4 7.5Z"
        fill="#FFFFFF"
      />
      <defs>
        <linearGradient id="instaflash-dark-badge" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9333EA" />
          <stop offset="0.5" stopColor="#EC4899" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function BrandLogo({
  href = "/",
  badge,
}: {
  href?: string;
  badge?: string;
}) {
  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <BrandHexMark className="h-7 w-7 shrink-0 shadow-md shadow-pink-500/20" />
      <span className="text-[1.1rem] font-extrabold tracking-[-0.02em] text-white">
        {BRAND.name}
      </span>
      {badge && (
        <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white/80 uppercase">
          {badge}
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <a
      href={href}
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-[#ec4899] focus-visible:outline-offset-2"
    >
      {inner}
    </a>
  );
}
