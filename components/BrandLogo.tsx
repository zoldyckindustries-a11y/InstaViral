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
  className = "h-7 w-7",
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
  const defaultHeight =
    variant === "icon"
      ? "h-8 w-8"
      : variant === "wordmark"
        ? "h-5 w-auto sm:h-6"
        : "h-6 w-auto sm:h-7";

  const inner = (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={ASSET_MAP[variant][mark]}
        alt={BRAND.name}
        className={`block select-none ${className ?? defaultHeight}`}
      />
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
      aria-label={BRAND.name}
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-[#ec4899] focus-visible:outline-offset-2"
    >
      {inner}
    </a>
  );
}
