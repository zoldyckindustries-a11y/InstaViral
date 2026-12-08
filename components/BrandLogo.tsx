import { BRAND } from "@/lib/brand";

export type LogoVariant = "full" | "wordmark" | "icon";
export type LogoMarkStyle = "bolt" | "ping";

const ASSET_MAP: Record<LogoVariant, Record<LogoMarkStyle, string>> = {
  full: {
    bolt: "/brand/instaviral-logo-bolt-dark-bg.svg",
    ping: "/brand/instaviral-logo-ping-dark-bg.svg",
  },
  wordmark: {
    bolt: "/brand/instaviral-wordmark-dark-bg.svg",
    ping: "/brand/instaviral-wordmark-dark-bg.svg",
  },
  icon: {
    bolt: "/brand/instaviral-icon-bolt.svg",
    ping: "/brand/instaviral-icon-ping.svg",
  },
};

export function BrandHexMark({
  className = "h-8 w-8",
  mark = "bolt",
}: {
  className?: string;
  mark?: LogoMarkStyle;
}) {
  return (
    <img
      src={ASSET_MAP.icon[mark]}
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
  mark = "bolt",
  className,
}: {
  href?: string;
  badge?: string;
  variant?: LogoVariant;
  mark?: LogoMarkStyle;
  className?: string;
}) {
  // Optical heights calibrated for the 5.73:1 SVG viewBox so the wordmark reads cleanly
  const defaultHeight =
    variant === "icon"
      ? "h-8 w-8 sm:h-9 sm:w-9"
      : variant === "wordmark"
        ? "h-[21px] w-auto sm:h-[24px]"
        : "h-[28px] w-auto sm:h-[33px]";

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={ASSET_MAP[variant][mark]}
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
