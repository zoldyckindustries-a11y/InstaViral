import { BRAND } from "@/lib/brand";

export default function BrandLogo({
  href = "/",
  badge,
}: {
  href?: string;
  badge?: string;
}) {
  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#161513] text-white shadow-xs"
      >
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M11.25 2.5L4.5 11.25H10L8.75 17.5L15.5 8.75H10L11.25 2.5Z"
            fill="url(#brand-bolt)"
          />
          <defs>
            <linearGradient id="brand-bolt" x1="4.5" y1="2.5" x2="15.5" y2="17.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB923C" />
              <stop offset="1" stopColor="#F43F5E" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="text-[1.0625rem] font-extrabold tracking-tight text-[#161513]">
        {BRAND.name}
      </span>
      {badge && (
        <span className="rounded-md border border-[#e6e3dc] bg-[#f1efea] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#5c5852] uppercase">
          {badge}
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <a href={href} className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-[#e11d48] focus-visible:outline-offset-2">
      {inner}
    </a>
  );
}
