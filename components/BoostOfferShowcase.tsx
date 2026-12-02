"use client";

import { useState } from "react";
import { Reveal } from "./Motion";

export interface BoostCardData {
  slug: string;
  tierLabel: string;
  quantity: number;
  price: number;
  popular?: boolean;
  checkoutLink: string;
  isPlaceholder: boolean;
}

export interface BoostOfferConfig {
  variant: "likes" | "views";
  step1Title: string;
  step2Title: string;
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix: string;
  subheadline: string;
  unitLabel: string;
  bullets: string[];
  skipLabel: string;
  footerItems: string[];
}

const THEME = {
  likes: {
    glowTop: "bg-rose-600/14",
    glowBottom: "bg-orange-600/12",
    step2Box: "border-red-500/70 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.18)]",
    step2Label: "text-orange-400",
    eyebrowPill: "border-rose-500/35 bg-rose-500/12 text-rose-300",
    headlineGrad: "from-[#fb923c] to-[#f43f5e]",
    heroGlow: "bg-rose-500/20",
    heroShadow: "shadow-rose-950/30",
    arrowStopEnd: "#F97316",
    badgeGlyph: "♥",
    badge1Grad: "from-pink-500 to-rose-500 shadow-pink-500/30",
    badge2Grad: "from-purple-500 to-pink-500 shadow-purple-500/30",
    badge3Grad: "from-fuchsia-600 to-orange-500",
    badge4Grad: "from-rose-500 to-orange-500 shadow-rose-500/35",
    popularCard: "border-orange-500/65 bg-gradient-to-b from-[#23121d] to-[#110c17] shadow-[0_0_45px_rgba(249,115,22,0.16)]",
    popularPill: "from-[#f97316] to-[#e11d48]",
    priceColor: "text-[#fb923c]",
    couponsBadge: "border-rose-500/35 bg-rose-500/15 text-rose-300",
    popularBtn: "from-[#f97316] to-[#e11d48] shadow-orange-500/20",
    defaultBtn: "border-rose-500/25 bg-[#24111b] hover:border-rose-500/50 hover:bg-[#321524]",
  },
  views: {
    glowTop: "bg-indigo-600/16",
    glowBottom: "bg-purple-600/14",
    step2Box: "border-indigo-500/75 bg-indigo-500/12 shadow-[0_0_20px_rgba(99,102,241,0.22)]",
    step2Label: "text-indigo-300",
    eyebrowPill: "border-indigo-500/35 bg-indigo-500/15 text-indigo-300",
    headlineGrad: "from-[#a78bfa] to-[#6366f1]",
    heroGlow: "bg-indigo-500/22",
    heroShadow: "shadow-indigo-950/30",
    arrowStopEnd: "#EF4444",
    badgeGlyph: "👁",
    badge1Grad: "from-pink-500 to-purple-500 shadow-pink-500/30",
    badge2Grad: "from-fuchsia-500 to-indigo-500 shadow-indigo-500/30",
    badge3Grad: "from-purple-500 to-rose-500",
    badge4Grad: "from-rose-500 to-red-500 shadow-rose-500/35",
    popularCard: "border-indigo-500/65 bg-gradient-to-b from-[#1a1430] to-[#100c1b] shadow-[0_0_45px_rgba(99,102,241,0.2)]",
    popularPill: "from-[#8b5cf6] to-[#6366f1]",
    priceColor: "text-[#818cf8]",
    couponsBadge: "border-indigo-500/35 bg-indigo-500/15 text-indigo-300",
    popularBtn: "from-[#8b5cf6] to-[#6366f1] shadow-indigo-500/25",
    defaultBtn: "border-indigo-500/25 bg-[#191530] hover:border-indigo-500/50 hover:bg-[#231d42]",
  },
};

export default function BoostOfferShowcase({
  config,
  cards,
  skipHref,
}: {
  config: BoostOfferConfig;
  cards: BoostCardData[];
  skipHref: string;
}) {
  const [notice, setNotice] = useState("");
  const theme = THEME[config.variant];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className={`animate-pulse-glow absolute top-24 left-1/2 h-[440px] w-[540px] -translate-x-1/2 rounded-full blur-[140px] ${theme.glowTop}`} />
        <div className={`absolute bottom-10 -right-24 h-[420px] w-[420px] rounded-full blur-[140px] ${theme.glowBottom}`} />
      </div>

      {/* Urgent Red Top Banner */}
      <div className="relative z-20 bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#dc2626] px-4 py-2.5 text-center text-white shadow-lg">
        <p className="text-xs font-extrabold tracking-wide uppercase sm:text-sm">
          YOUR ORDER IS CONFIRMED ✓
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-white/90 sm:text-xs">
          Here is one optional add-on before you go. Skip it anytime.
        </p>
      </div>

      {/* 3-Step Funnel Progress Bar */}
      <div className="relative z-20 border-b border-white/10 bg-[#0b0913]/95 px-4 py-3.5 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            <div className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-2 text-center">
              <p className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                ✓ STEP 1
              </p>
              <p className="text-[11px] font-extrabold tracking-wide text-white uppercase">
                {config.step1Title}
              </p>
            </div>

            <div className={`rounded-lg border px-3 py-2 text-center ${theme.step2Box}`}>
              <p className={`text-[10px] font-bold tracking-wider uppercase ${theme.step2Label}`}>
                ✓ STEP 2
              </p>
              <p className="text-[11px] font-extrabold tracking-wide text-white uppercase">
                {config.step2Title}
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center opacity-60">
              <p className="text-[10px] font-bold tracking-wider text-white/50 uppercase">
                ✓ STEP 3
              </p>
              <p className="text-[11px] font-extrabold tracking-wide text-white/60 uppercase">
                PURCHASE COMPLETE
              </p>
            </div>
          </div>

          <p className="mt-2 text-center text-[11px] font-semibold text-white/75">
            You only get access to this page once!
          </p>
        </div>
      </div>

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="text-center">
          <div className={`animate-fade-up inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-extrabold tracking-wider uppercase ${theme.eyebrowPill}`}>
            <span>{config.eyebrow}</span>
          </div>

          <h1
            style={{ animationDelay: "70ms" }}
            className="animate-fade-up mx-auto mt-4 max-w-xl text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl sm:leading-[1.12]"
          >
            {config.headlinePrefix}{" "}
            <span className={`bg-gradient-to-r bg-clip-text text-transparent ${theme.headlineGrad}`}>
              {config.headlineHighlight}
            </span>{" "}
            {config.headlineSuffix}
          </h1>

          {/* Hero Visual Card */}
          <div
            style={{ animationDelay: "140ms" }}
            className={`animate-pop-in relative mx-auto mt-7 flex h-64 max-w-md items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#170f26] via-[#130b1e] to-[#0c0814] p-4 shadow-2xl sm:h-72 ${theme.heroShadow}`}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className={`absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${theme.heroGlow}`} />
              <svg viewBox="0 0 400 260" fill="none" className="h-full w-full opacity-45">
                <path
                  d="M235 230L335 75M335 75L302 82M335 75L338 110"
                  stroke={`url(#boost-arrow-${config.variant})`}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id={`boost-arrow-${config.variant}`} x1="235" y1="230" x2="335" y2="75" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#9333EA" stopOpacity="0.2" />
                    <stop offset="1" stopColor={theme.arrowStopEnd} />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div className="animate-float-alt absolute top-8 left-7 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-sm text-white shadow-lg shadow-pink-500/30 sm:left-10">
              {config.variant === "views" ? "▶" : "♥"}
            </div>
            <div className="animate-float-slow absolute bottom-7 left-6 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 shadow-xl sm:left-10">
              <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7 text-white">
                <rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
                <circle cx="16.8" cy="7.2" r="1" fill="currentColor" />
              </svg>
            </div>

            {/* Center Smartphone */}
            <div className="relative z-10 w-32 -rotate-3 overflow-hidden rounded-[1.5rem] border-[3px] border-white/20 bg-[#0d0a14] p-1.5 shadow-2xl sm:w-36">
              <div className="mx-auto mb-1 h-1.5 w-10 rounded-full bg-black" />
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src="/images/niche-fashion.jpg"
                  alt="Instagram post preview"
                  className="aspect-[3/4] w-full object-cover"
                />
                {config.variant === "views" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/25 text-xs text-white backdrop-blur-xs">
                      ▶
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 to-transparent px-2 py-1.5 text-[9px] font-bold text-white">
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    {config.variant === "views" ? "▶ 1.2M" : "♥ 99k"}
                  </span>
                  <span>•••</span>
                </div>
              </div>
            </div>

            {/* Right floating viral badges */}
            <div className={`animate-float-slow absolute top-5 right-10 z-20 rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-extrabold text-white shadow-lg sm:right-14 ${theme.badge1Grad}`}>
              {theme.badgeGlyph} +10K
            </div>
            <div className={`animate-float-alt absolute top-16 right-6 z-20 rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-extrabold text-white shadow-lg sm:right-10 ${theme.badge2Grad}`}>
              {theme.badgeGlyph} +50K
            </div>
            <div className={`animate-float-reverse absolute top-28 right-8 z-20 rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-extrabold text-white shadow-lg sm:right-12 ${theme.badge3Grad}`}>
              {theme.badgeGlyph} +100K
            </div>
            <div className={`animate-float-slow absolute right-4 bottom-6 z-20 rounded-2xl bg-gradient-to-r px-4 py-2 text-sm font-extrabold text-white shadow-xl sm:right-8 ${theme.badge4Grad}`}>
              {theme.badgeGlyph} +1M
            </div>
            <div className="animate-float-alt absolute top-4 right-4 z-20 text-xl sm:right-6" aria-hidden="true">
              🚀
            </div>
          </div>

          <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-white/60 sm:text-sm">
            {config.subheadline}
          </p>

        </section>

        {notice && (
          <div
            role="status"
            className="mx-auto mt-5 max-w-3xl rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-center text-xs font-semibold text-amber-200"
          >
            {notice}
          </div>
        )}

        {/* 2x2 Packages Grid */}
        <section aria-label={`${config.unitLabel} packages`} className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
          {cards.map((card, idx) => {
            const isPopular = Boolean(card.popular);
            return (
              <Reveal key={card.slug} delay={idx * 60}>
                <div
                  className={`relative flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 ${
                    isPopular
                      ? `border ${theme.popularCard}`
                      : "border border-white/10 bg-[#110d19] hover:border-white/25"
                  }`}
                >
                  {isPopular && (
                    <span className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r px-3.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase shadow-md ${theme.popularPill}`}>
                      ★ MOST POPULAR
                    </span>
                  )}

                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-white/55 uppercase">
                      {card.tierLabel}
                    </p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="tabular text-3xl font-extrabold text-white">
                        {card.quantity.toLocaleString("en-US")}
                      </span>
                      <span className="text-sm font-medium text-white/60">{config.unitLabel}</span>
                    </div>

                    <p className={`tabular text-3xl font-extrabold ${theme.priceColor}`}>
                      ${card.price.toFixed(2)}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-white/75">
                      {config.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <span className="text-emerald-400">✓</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                  </div>

                  {card.isPlaceholder ? (
                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          `Checkout para ${card.quantity.toLocaleString("en-US")} ${config.unitLabel} ainda está com link PLACEHOLDER em lib/plans.ts (${card.slug}).`,
                        )
                      }
                      className={`btn-sheen mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition-all sm:text-sm ${
                        isPopular
                          ? `bg-gradient-to-r text-white shadow-lg hover:brightness-110 ${theme.popularBtn}`
                          : `border text-white ${theme.defaultBtn}`
                      }`}
                    >
                      <span>Get my {card.quantity.toLocaleString("en-US")} {config.unitLabel}</span>
                      <span>→</span>
                    </button>
                  ) : (
                    <a
                      href={card.checkoutLink}
                      className={`btn-sheen mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition-all sm:text-sm ${
                        isPopular
                          ? `bg-gradient-to-r text-white shadow-lg hover:brightness-110 ${theme.popularBtn}`
                          : `border text-white ${theme.defaultBtn}`
                      }`}
                    >
                      <span>Get my {card.quantity.toLocaleString("en-US")} {config.unitLabel}</span>
                      <span>→</span>
                    </a>
                  )}
                </div>
              </Reveal>
            );
          })}
        </section>

        {/* Skip Link */}
        <div className="mt-8 text-center">
          <a
            href={skipHref}
            className="inline-block text-xs font-medium text-white/45 transition-colors hover:text-white/80"
          >
            {config.skipLabel}
          </a>
        </div>

        {/* Bottom Security Strip */}
        <div className="mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[11px] text-white/60">
          {config.footerItems.map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              {item}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}
