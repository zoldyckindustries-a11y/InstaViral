import { BRAND } from "@/lib/brand";

export type LogoVariant = "full" | "mono" | "wordmark" | "icon";

const ASSET_MAP: Record<LogoVariant, string> = {
  full: "/brand/gotrendin-logo-dark-bg.svg",
  mono: "/brand/gotrendin-logo-mono-white.svg",
  wordmark: "/brand/gotrendin-logo-dark-bg.svg",
  icon: "/brand/gotrendin-icon.svg",
};

export function BrandHexMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <img
      src={ASSET_MAP.icon}
      alt=""
      aria-hidden="true"
      className={`select-none ${className}`}
    />
  );
}

export default function BrandLogo({
  href = "/",
  badge,
  variant = "full",
  className,
}: {
  href?: string;
  badge?: string;
  variant?: LogoVariant;
  className?: string;
}) {
  // Optical heights calibrated for the 4.64:1 GoTrendin' SVG viewBox
  const defaultHeight =
    variant === "icon"
      ? "h-8 w-8 sm:h-9 sm:w-9"
      : variant === "mono"
        ? "h-[24px] w-auto sm:h-[26px]"
        : "h-[30px] w-auto sm:h-[36px]";

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={ASSET_MAP[variant]}
        alt={BRAND.name}
        className={`block shrink-0 select-none ${className ?? defaultHeight}`}
      />
      {badge && (
        <span className="rounded-md border border-white/12 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white/75 uppercase">
          {badge}
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <a
      href={href}
      aria-label={BRAND.name}
      className="inline-flex items-center rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[#ec4899] focus-visible:outline-offset-2"
    >
      {inner}
    </a>
  );
}
