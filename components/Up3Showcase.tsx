"use client";

import { useState } from "react";
import { Reveal } from "./Motion";

const WITHOUT_PROTECTION = [
  "Instagram detects unusual follower growth and flags your account",
  "Your account gets restricted, shadowbanned or permanently deleted",
  "You lose all your posts, followers and years of work",
  "No way to recover — Instagram rarely restores banned accounts",
];

const WITH_PROTECTION = [
  "Gradual follower delivery to avoid Instagram's spam detection",
  "Accounts are filtered so only safe profiles follow you",
  "Gradual pace keeps your growth looking natural",
  "If anything happens, your order is re-delivered for free",
];

export default function Up3Showcase({
  brandName,
  price,
  checkoutLink,
  isPlaceholder,
  skipHref,
}: {
  brandName: string;
  price: number;
  checkoutLink: string;
  isPlaceholder: boolean;
  skipHref: string;
}) {
  const [notice, setNotice] = useState("");
  const formattedPrice = price.toFixed(2);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      {/* Ambient background glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute top-24 left-1/2 h-[440px] w-[540px] -translate-x-1/2 rounded-full bg-purple-600/15 blur-[140px]" />
        <div className="absolute bottom-10 -left-24 h-[380px] w-[380px] rounded-full bg-rose-600/12 blur-[140px]" />
      </div>

      {/* Urgent Red Top Banner */}
      <div className="relative z-20 bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#dc2626] px-4 py-2.5 text-center text-white shadow-lg">
        <p className="text-xs font-extrabold tracking-wide uppercase sm:text-sm">
          WAIT! YOUR PURCHASE IS NOT COMPLETE YET...
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-white/90 sm:text-xs">
          Do not press &quot;back&quot;, do not reload or close this page.
        </p>
      </div>

      {/* 3-Step Progress Bar */}
      <div className="relative z-20 border-b border-white/10 bg-[#0b0913]/95 px-4 py-3.5 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            <div className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-2 text-center">
              <p className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                ✓ STEP 1
              </p>
              <p className="text-[11px] font-extrabold tracking-wide text-white uppercase">
                YOU HAVE NEW FOLLOWERS
              </p>
            </div>

            <div className="rounded-lg border border-red-500/70 bg-red-500/10 px-3 py-2 text-center shadow-[0_0_20px_rgba(239,68,68,0.18)]">
              <p className="text-[10px] font-bold tracking-wider text-orange-400 uppercase">
                ✓ STEP 2
              </p>
              <p className="text-[11px] font-extrabold tracking-wide text-white uppercase">
                PROTECT YOUR ACCOUNT AGAINST BANNING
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

          <p className="mt-2 text-center text-[11px] font-semibold text-amber-400">
            ⚠ This step is very important to prevent Instagram from taking down your account
          </p>
          <p className="mt-0.5 text-center text-[11px] font-bold text-white/85">
            You only get access to this page once!
          </p>
        </div>
      </div>

      <main className="relative z-10 mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="text-center">
          <div className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/12 px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-rose-300 uppercase">
            <span aria-hidden="true">🛡️</span>
            <span>ACCOUNT PROTECTION SHIELD</span>
          </div>

          <h1
            style={{ animationDelay: "70ms" }}
            className="animate-fade-up mx-auto mt-4 max-w-md text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl sm:leading-[1.1]"
          >
            Protect your{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] bg-clip-text text-transparent">
              Instagram
            </span>
            <br />
            Account
          </h1>

          <p
            style={{ animationDelay: "120ms" }}
            className="animate-fade-up mx-auto mt-3.5 max-w-md text-xs leading-relaxed text-white/60 sm:text-sm"
          >
            Instagram has been banning accounts for any reason — especially after a sudden spike in followers. One wrong move and your account is gone forever.
          </p>

          {/* Before / After Phone Comparison */}
          <div
            style={{ animationDelay: "180ms" }}
            className="animate-pop-in mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-4"
          >
            {/* Left Phone: WITHOUT PROTECTION */}
            <div className="flex flex-col items-center">
              <div className="relative flex h-56 w-40 flex-col justify-between overflow-hidden rounded-[1.6rem] border-2 border-red-500/55 bg-[#0c080e] p-3 text-left shadow-[0_0_32px_rgba(239,68,68,0.18)]">
                <div className="flex items-center justify-between text-[9px] text-white/50">
                  <span>Instagram</span>
                  <span>•••</span>
                </div>

                <div className="relative my-auto space-y-1.5 text-center">
                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-sm">
                    👤
                  </div>
                  <p className="text-[10px] font-bold text-white">We disabled your account</p>
                  <p className="text-[8px] leading-tight text-white/45">
                    Your account was disabled for unusual activity. You cannot log in or recover posts.
                  </p>
                  {/* Big Red X Overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16 drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]">
                      <path
                        d="M16 16L48 48M48 16L16 48"
                        stroke="#EF4444"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="rounded-md bg-red-500/20 py-1 text-center text-[8px] font-bold text-red-300">
                  Account Suspended
                </div>
              </div>

              <span className="mt-3 rounded-full border border-red-500/40 bg-red-500/15 px-3 py-1 text-[10px] font-extrabold tracking-wider text-red-300 uppercase">
                WITHOUT PROTECTION
              </span>
            </div>

            {/* Arrow between cards */}
            <div className="text-lg font-bold text-white/45 sm:pb-6" aria-hidden="true">
              <span className="hidden sm:inline">→</span>
              <span className="sm:hidden">↓</span>
            </div>

            {/* Right Phone: WITH PROTECTION */}
            <div className="flex flex-col items-center">
              <div className="relative flex h-56 w-40 flex-col justify-between overflow-hidden rounded-[1.6rem] border-2 border-emerald-400/60 bg-white p-3 text-left text-[#161922] shadow-[0_0_32px_rgba(16,185,129,0.2)]">
                <div className="flex items-center justify-between text-[8px] font-bold text-[#5a6270]">
                  <span>Advanced Protection</span>
                  <span className="text-emerald-600">●</span>
                </div>

                <div className="my-auto space-y-1.5 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                    <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                      <path d="M10 2.5L16 5V9.5C16 13.4 13.4 16.3 10 17.5C6.6 16.3 4 13.4 4 9.5V5L10 2.5Z" stroke="currentColor" strokeWidth="1.6" />
                      <path d="M7.5 10L9.2 11.7L12.8 8.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-[10px] font-extrabold text-[#161922]">
                    Your account now has Advanced Protection
                  </p>
                  <p className="text-[8px] leading-tight text-[#5a6270]">
                    Gradual safe delivery and filtered accounts keep your profile protected 24/7.
                  </p>
                </div>

                <div className="rounded-md bg-emerald-500 py-1 text-center text-[8px] font-bold text-white">
                  Protected &amp; Active
                </div>
              </div>

              <span className="mt-3 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[10px] font-extrabold tracking-wider text-emerald-300 uppercase">
                WITH PROTECTION
              </span>
            </div>
          </div>
        </section>

        {/* Warning Card: What happens without protection */}
        <Reveal delay={60} className="mt-9">
          <div className="rounded-2xl border border-red-500/30 bg-[#1a0c12] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xs font-extrabold text-rose-300 sm:text-sm">
              <span aria-hidden="true">⚠</span>
              <span>What happens without protection</span>
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-xs text-white/75">
              {WITHOUT_PROTECTION.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="font-bold text-red-400" aria-hidden="true">✕</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Safety Card: What our protection does */}
        <Reveal delay={110} className="mt-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-[#0b1b19] p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xs font-extrabold text-emerald-300 sm:text-sm">
              <span aria-hidden="true">🛡️</span>
              <span>What our protection does</span>
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-xs text-white/80">
              {WITH_PROTECTION.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="font-bold text-emerald-400" aria-hidden="true">✓</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {notice && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-center text-xs font-semibold text-amber-200"
          >
            {notice}
          </div>
        )}

        {/* Activate Protection CTA Card */}
        <Reveal delay={160} direction="scale" className="mt-5">
          <div className="rounded-3xl border border-purple-500/40 bg-gradient-to-b from-[#211333] to-[#120c1e] p-6 text-center shadow-[0_0_50px_rgba(168,85,247,0.18)] sm:p-8">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-purple-300 uppercase">
              <span aria-hidden="true">🛡️</span>
              <span>ACTIVATE ACCOUNT PROTECTION</span>
            </p>

            <p className="tabular mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              ${formattedPrice}
            </p>
            <p className="mt-1 text-xs text-white/55">One-time · Covers your entire order</p>

            {isPlaceholder ? (
              <button
                type="button"
                onClick={() =>
                  setNotice(
                    "Checkout de Account Protection ainda está com link PLACEHOLDER_UP3 em lib/plans.ts.",
                  )
                }
                className="btn-sheen mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] py-3.5 text-sm font-extrabold tracking-wide text-white uppercase shadow-lg shadow-fuchsia-600/25 transition-all hover:brightness-110"
              >
                <span aria-hidden="true">🛡️</span>
                <span>PROTECT MY ACCOUNT — ${formattedPrice}</span>
              </button>
            ) : (
              <a
                href={checkoutLink}
                className="btn-sheen mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] py-3.5 text-sm font-extrabold tracking-wide text-white uppercase shadow-lg shadow-fuchsia-600/25 transition-all hover:brightness-110"
              >
                <span aria-hidden="true">🛡️</span>
                <span>PROTECT MY ACCOUNT — ${formattedPrice}</span>
              </a>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-white/50">
              <span>🔒 Instant activation</span>
              <span>✓ Your account stays safe</span>
              <span>⚡ One-time payment</span>
            </div>
          </div>
        </Reveal>

        {/* Skip Link & Micro Footer */}
        <div className="mt-6 text-center">
          <a
            href={skipHref}
            className="inline-block text-xs font-medium text-white/40 transition-colors hover:text-white/75"
          >
            No thanks, skip protection →
          </a>
          <p className="mt-4 text-[10px] text-white/30">
            {brandName} · Account Protection · Available 24/7
          </p>
        </div>
      </main>
    </div>
  );
}
