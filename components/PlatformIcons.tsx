import type { PlatformId } from "@/lib/catalog";

export function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-grad)" />
      <rect x="5.5" y="5.5" width="13" height="13" rx="4" stroke="#FFFFFF" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.7" />
      <circle cx="16.3" cy="7.7" r="1" fill="#FFFFFF" />
      <defs>
        <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="0.45" stopColor="#EC4899" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function PlatformBadgeIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: PlatformId;
  className?: string;
}) {
  void platform;
  return <InstagramIcon className={className} />;
}

export function TrustStars() {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#00b67a] text-white">
          <svg viewBox="0 0 12 12" fill="currentColor" className="h-2.5 w-2.5">
            <path d="M6 1L7.4 4.1L10.8 4.5L8.2 6.8L8.9 10.2L6 8.5L3.1 10.2L3.8 6.8L1.2 4.5L4.6 4.1L6 1Z" />
          </svg>
        </span>
      ))}
    </span>
  );
}

export function PaymentBadges() {
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Accepted payment methods">
      <span className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-tight text-white">
        Pay
      </span>
      <span className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-tight text-white">
        G Pay
      </span>
      <span className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-extrabold tracking-tight text-sky-300">
        VISA
      </span>
      <span className="inline-flex items-center gap-0.5 rounded border border-white/15 bg-white/10 px-1.5 py-0.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
        <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-[#f59e0b]/90" />
      </span>
      <span className="rounded border border-sky-400/30 bg-sky-600/80 px-1.5 py-0.5 text-[9px] font-extrabold tracking-tight text-white">
        AMEX
      </span>
    </div>
  );
}
