"use client";

import { useEffect, useState } from "react";
import type { Plan } from "@/lib/plans";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BoltIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  DollarIcon,
  FlameIcon,
  GlobeIcon,
  HeartIcon,
  LockIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TargetIcon,
  TrendingUpIcon,
  UsersIcon,
} from "./Icons";
import LandingShell from "./LandingShell";
import { TrustStars } from "./PlatformIcons";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

const HIGHLIGHTS = [
  { label: "Travel", tint: "from-sky-400/25 to-indigo-500/25" },
  { label: "Food", tint: "from-amber-400/25 to-orange-500/25" },
  { label: "Fitness", tint: "from-emerald-400/25 to-teal-500/25" },
  { label: "Studio", tint: "from-fuchsia-400/25 to-pink-500/25" },
  { label: "Life", tint: "from-purple-400/25 to-violet-500/25" },
];

const FEED = [
  { src: "/images/feed-1.jpg", alt: "Mountains above the clouds at sunset" },
  { src: "/images/feed-2.jpg", alt: "Green hills under a cloudy sky" },
  { src: "/images/feed-3.jpg", alt: "Motorcycle rider on the road" },
  { src: "/images/feed-4.jpg", alt: "Boat on a turquoise mountain lake" },
  { src: "/images/feed-5.jpg", alt: "Green valley at sunset" },
  { src: "/images/feed-6.jpg", alt: "Milky way above snowy mountains" },
];

function Feature({
  icon,
  tone = "neutral",
  title,
  text,
}: {
  icon: React.ReactNode;
  tone?: "neutral" | "accent";
  title: string;
  text: string;
}) {
  return (
    <li className="flex items-start gap-3.5">
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
          tone === "accent"
            ? "border-pink-500/25 bg-pink-500/10 text-pink-300"
            : "border-white/10 bg-white/[0.04] text-emerald-300"
        }`}
      >
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-white">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-white/55">{text}</p>
      </div>
    </li>
  );
}

export default function HomeLanding({ plans }: { plans: PublicPlan[] }) {
  const [live, setLive] = useState(17798);
  const [barPct, setBarPct] = useState(78);
  const minPrice = Math.min(...plans.map((p) => p.price));

  useEffect(() => {
    const t = setInterval(() => {
      setLive((v) => v + Math.floor(Math.random() * 3) + 1);
      setBarPct((p) => (p >= 94 ? 76 : p + 1.5));
    }, 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <LandingShell>
      {/* Hero */}
      <section className="px-4 pt-8 pb-12 text-center sm:px-6 sm:pt-14 sm:pb-14">
        <div className="mx-auto max-w-[820px]">
          <div className="animate-fade-up inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11.5px] font-semibold text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:gap-2.5 sm:px-4 sm:text-sm">
            <span className="flex -space-x-2">
              {[
                { src: "/images/social/creator-office.jpg", pos: "object-[50%_22%]" },
                { src: "/images/social/creator-couch.jpg", pos: "object-[50%_20%]" },
                { src: "/images/social/creator-phone.jpg", pos: "object-[50%_15%]" },
              ].map((avatar) => (
                <img
                  key={avatar.src}
                  src={avatar.src}
                  alt=""
                  aria-hidden="true"
                  className={`h-5 w-5 rounded-full object-cover ${avatar.pos} ring-2 ring-[#0d0916] sm:h-6 sm:w-6`}
                />
              ))}
            </span>
            <TrustStars />
            <span>
              <strong className="text-white">4.9/5</strong> · 50,000+ creators
            </span>
          </div>

          <h1 className="animate-fade-up mt-5 text-[2rem] leading-[1.08] font-extrabold tracking-[-0.038em] sm:mt-6 sm:text-5xl lg:text-[3.85rem] lg:leading-[1.06]">
            Watch your Instagram
            <br />
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              explode with followers
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-[540px] text-[15px] leading-relaxed text-white/65 sm:mt-5 sm:text-lg">
            See what your profile looks like with real momentum. Pick your follower type below and start growing in minutes.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3.5 sm:mt-7 sm:flex-row">
            <a
              href="#choose-type"
              className="btn-gradient-cta btn-sheen inline-flex min-h-[48px] w-full max-w-[340px] items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white sm:w-auto sm:text-base"
            >
              Choose your follower type
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[11.5px] font-medium text-white/55 sm:gap-x-4 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <LockIcon className="h-3.5 w-3.5 text-emerald-400" />
                No password
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BoltIcon className="h-3.5 w-3.5 text-amber-400" />
                24h delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="h-3.5 w-3.5 text-purple-300" />
                30-day guarantee
              </span>
            </div>
          </div>
        </div>

        {/* Celular + notificações */}
        <div className="relative mx-auto mt-10 flex max-w-[680px] flex-col items-center sm:mt-12">
          {/* Glow atrás do celular */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-purple-600/25 via-pink-500/20 to-orange-500/15 blur-[80px]"
          />

          <Toast
            className="hidden sm:flex sm:absolute sm:top-12 sm:left-0 animate-float-slow"
            iconBg="bg-purple-500/20 text-purple-300 ring-1 ring-purple-400/25"
          >
            <UsersIcon className="h-4 w-4" />
            <ToastTitle>+14,330 new followers</ToastTitle>
            <ToastSub>delivered right now</ToastSub>
          </Toast>

          <Phone />

          <Toast
            className="hidden sm:flex sm:absolute sm:top-[245px] sm:-right-2 animate-float-alt"
            iconBg="bg-pink-500/20 text-pink-400 ring-1 ring-pink-400/25"
          >
            <HeartIcon className="h-4 w-4" />
            <ToastTitle>+1,247 new likes</ToastTitle>
            <ToastSub>across recent posts</ToastSub>
          </Toast>

          <Toast
            className="hidden sm:flex sm:absolute sm:top-[445px] sm:left-2 animate-float-reverse"
            iconBg="bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30"
          >
            <CheckIcon className="h-4 w-4" />
            <ToastTitle>Delivery complete</ToastTitle>
            <ToastSub>100% real &amp; guaranteed</ToastSub>
          </Toast>

          {/* Compact mobile toast strip so user doesn't scroll past 3 stacked toasts */}
          <div className="mt-5 grid w-full max-w-[340px] grid-cols-3 gap-2 sm:hidden">
            <div className="rounded-xl border border-white/10 bg-[#151022]/90 px-2.5 py-2.5 text-center">
              <p className="tabular text-xs font-extrabold text-purple-300">+14,330</p>
              <p className="mt-0.5 text-[10px] text-white/50">Followers</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#151022]/90 px-2.5 py-2.5 text-center">
              <p className="tabular text-xs font-extrabold text-pink-400">+1,247</p>
              <p className="mt-0.5 text-[10px] text-white/50">Post Likes</p>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-2.5 text-center">
              <p className="text-xs font-extrabold text-emerald-400">100%</p>
              <p className="mt-0.5 text-[10px] text-white/55">Guaranteed</p>
            </div>
          </div>
        </div>

        {/* Contador ao vivo */}
        <div className="glass-panel mx-auto mt-6 flex max-w-[490px] items-center gap-3 rounded-2xl px-4 py-3.5 text-left sm:mt-7 sm:gap-4 sm:px-5 sm:py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pink-500/25 bg-gradient-to-br from-purple-500/20 to-pink-500/15 text-pink-300 sm:h-10 sm:w-10">
            <TrendingUpIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <p className="truncate text-[11px] font-semibold text-white/70 sm:text-xs">Followers delivered in real time</p>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] transition-all duration-700 ease-out"
                style={{ width: `${barPct}%` }}
              />
            </div>
          </div>
          <div className="shrink-0 text-right">
            <span className="tabular text-base font-extrabold text-white sm:text-lg">{live.toLocaleString("en-US")}</span>
            <p className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">Today</p>
          </div>
        </div>
      </section>

      {/* Tipo de seguidores */}
      <section id="choose-type" className="scroll-mt-10 px-4 pt-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-[960px] text-center">
          <p className="font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-pink-400 uppercase">
            Step 1 of 3 · Select Your Growth Style
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-[2.25rem]">
            What type of followers do you want?
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm text-white/60 sm:text-base">
            Both options use 100% real accounts with zero password required. Pick the one that fits your goal:
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 text-left md:grid-cols-2">
            {/* Real Followers */}
            <div className="glass-panel flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:border-white/20">
              <div className="flex items-center justify-center gap-1.5 border-b border-emerald-500/20 bg-emerald-500/[0.1] py-2.5 text-[11px] font-extrabold tracking-[0.14em] text-emerald-300 uppercase">
                <BoltIcon className="h-3.5 w-3.5" />
                Best Value · Fast Social Proof
              </div>
              <div className="flex flex-1 flex-col">
                <div className="border-b border-white/[0.07] px-6 pt-6 pb-5 sm:px-7">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <GlobeIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold tracking-tight text-white">Real Followers</h3>
                      <p className="text-xs font-medium text-white/55">Quick credibility &amp; authority boost</p>
                    </div>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-white/65">
                    Real followers delivered fast. Ideal if you want to{" "}
                    <strong className="font-semibold text-white">look established instantly</strong>, build social proof and turn profile visitors into followers.
                  </p>
                </div>

                <ul className="flex-1 space-y-4 px-6 py-6 sm:px-7">
                  <Feature icon={<BoltIcon className="h-4 w-4" />} title="Delivery in up to 24h" text="Starts arriving right after checkout confirmation" />
                  <Feature icon={<CheckCircleIcon className="h-4 w-4" />} title="100% Real Followers" text="Active, authentic-looking profiles — never empty bots" />
                  <Feature icon={<DollarIcon className="h-4 w-4" />} title="Accessible pricing" text={`Starting at $${minPrice.toFixed(2)} — one-time payment`} />
                  <Feature icon={<ShieldCheckIcon className="h-4 w-4" />} title="Zero account risk" text="No password ever required · 100% safe method" />
                </ul>

                <div className="mx-6 rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3 text-xs leading-relaxed text-white/65 sm:mx-7">
                  <span className="font-bold text-emerald-400">Best for:</span>{" "}
                  Building instant social proof, impressing visitors &amp; growing fast
                </div>

                <div className="px-6 pt-5 pb-6 sm:px-7">
                  <a
                    href="/plans?niche=aleatorio"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.06] py-3.5 text-center text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-white/30 hover:bg-white/[0.12]"
                  >
                    Start growing
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Niche-Targeted */}
            <div className="glass-panel-featured relative flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:border-pink-500/50">
              <div className="flex items-center justify-center gap-1.5 border-b border-pink-500/25 bg-gradient-to-r from-purple-600/25 via-pink-600/25 to-orange-500/25 py-2.5 text-[11px] font-extrabold tracking-[0.14em] text-pink-300 uppercase">
                <StarIcon className="h-3.5 w-3.5 text-amber-300" />
                Most Chosen · Recommended
              </div>
              <div className="flex flex-1 flex-col">
                <div className="border-b border-white/[0.08] px-6 pt-6 pb-5 sm:px-7">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-pink-500/30 bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-pink-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                      <TargetIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold tracking-tight text-white">Niche-Targeted Followers</h3>
                      <p className="text-xs font-medium text-pink-200/70">Qualified audience aligned with your content</p>
                    </div>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-white/70">
                    Followers matched to your specific niche — people who{" "}
                    <strong className="font-semibold text-white">genuinely care</strong> about your topic, engage with posts and buy your offers.
                  </p>
                </div>

                <ul className="flex-1 space-y-4 px-6 py-6 sm:px-7">
                  <Feature icon={<FlameIcon className="h-4 w-4" />} tone="accent" title="3x Higher Engagement" text="More relevant likes, comments and profile visits" />
                  <Feature icon={<SparklesIcon className="h-4 w-4" />} tone="accent" title="Buyer-Ready Audience" text="Followers interested in your category and offers" />
                  <Feature icon={<ChartBarIcon className="h-4 w-4" />} tone="accent" title="Stronger Explore Signals" text="Helps Instagram push your posts to similar users" />
                  <Feature icon={<TargetIcon className="h-4 w-4" />} tone="accent" title="Matched to Your Niche" text="Business, Fitness, Fashion, Food, Lifestyle &amp; more" />
                </ul>

                <div className="mx-6 rounded-xl border border-pink-500/20 bg-pink-500/[0.07] px-4 py-3 text-xs leading-relaxed text-white/70 sm:mx-7">
                  <span className="font-bold text-pink-300">Best for:</span>{" "}
                  Brands, creators, coaches &amp; stores looking to convert followers into clients
                </div>

                <div className="px-6 pt-5 pb-6 sm:px-7">
                  <a
                    href="/plans?niche=nichado"
                    className="btn-gradient-cta btn-sheen flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-center text-sm font-extrabold text-white"
                  >
                    Find my niche audience
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LandingShell>
  );
}

function Toast({ className = "", iconBg, children }: { className?: string; iconBg: string; children: React.ReactNode }) {
  const [icon, ...text] = Array.isArray(children) ? children : [children];
  return (
    <div
      className={`z-20 items-center gap-3 whitespace-nowrap rounded-2xl border border-white/12 bg-[#140f22]/92 px-4 py-3 text-left shadow-[0_18px_40px_rgba(0,0,0,0.55)] backdrop-blur-md ${className}`}
    >
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>{icon}</span>
      <div className="min-w-0">{text}</div>
    </div>
  );
}

const ToastTitle = ({ children }: { children: React.ReactNode }) => (
  <p className="tabular text-xs font-extrabold tracking-tight text-white">{children}</p>
);
const ToastSub = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10.5px] font-medium text-white/55">{children}</p>
);

function Phone() {
  return (
    <div className="relative z-10 w-full max-w-[288px] overflow-hidden rounded-[2.45rem] border-[5px] border-[#2c2838] bg-[#0f0e13] text-left shadow-[0_32px_90px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.08)] sm:max-w-[292px] sm:rounded-[2.6rem]">
      {/* Dynamic Island */}
      <div aria-hidden="true" className="mx-auto mt-2.5 h-5 w-24 rounded-full bg-black ring-1 ring-white/[0.06]" />

      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-3">
        <div className="flex items-center gap-1">
          <span className="text-[13px] font-extrabold tracking-tight text-white">yourinstagram</span>
          <BadgeCheckIcon className="h-3.5 w-3.5 text-sky-400" />
        </div>
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-white/80" fill="none" aria-hidden="true">
          <path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Profile Header */}
      <div className="mt-3.5 flex items-center gap-4 px-3.5">
        <div className="h-[74px] w-[74px] shrink-0 rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[2.5px]">
          <div className="flex h-full w-full items-center justify-center rounded-full border-[3px] border-[#0f0e13] bg-gradient-to-br from-[#9333ea] via-[#ec4899] to-[#f43f5e]">
            <svg viewBox="0 0 24 24" fill="white" className="h-8 w-8 opacity-95" aria-hidden="true">
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
            </svg>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 text-center">
          {[
            ["48", "posts"],
            ["15.6k", "followers"],
            ["243", "following"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className={`tabular text-[15px] font-extrabold ${l === "followers" ? "text-pink-300" : "text-white"}`}>{n}</p>
              <p className="text-[9.5px] text-white/55">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bio */}
      <div className="mt-3 space-y-0.5 px-3.5 text-[11px] leading-snug">
        <p className="font-bold text-white">Your Brand</p>
        <p className="text-white/75">Creator &amp; Entrepreneur · Worldwide</p>
        <p className="font-medium text-sky-400">yourlink.com</p>
      </div>

      {/* Action Buttons */}
      <div className="mt-3 flex gap-1.5 px-3.5">
        <span className="flex-1 rounded-lg bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] py-1.5 text-center text-[10.5px] font-bold text-white">
          Follow
        </span>
        <span className="flex-1 rounded-lg bg-white/[0.1] py-1.5 text-center text-[10.5px] font-bold text-white/90">
          Message
        </span>
      </div>

      {/* Story Highlights */}
      <div className="mt-3.5 flex gap-3 overflow-hidden px-3.5">
        {HIGHLIGHTS.map((h) => (
          <div key={h.label} className="flex shrink-0 flex-col items-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[1.5px]">
              <span className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${h.tint} border-2 border-[#0f0e13] text-[10px] font-bold text-white/85`}>
                {h.label.slice(0, 2).toUpperCase()}
              </span>
            </span>
            <span className="mt-1 text-[8.5px] font-medium text-white/75">{h.label}</span>
          </div>
        ))}
      </div>

      {/* Grid Tabs */}
      <div className="mt-3 grid grid-cols-3 border-t border-white/10 py-2 text-white/70">
        <div className="flex justify-center border-b-2 border-white pb-1 text-white">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <rect x="2.5" y="2.5" width="11" height="11" stroke="currentColor" strokeWidth="1.3" />
            <path d="M2.5 8h11M8 2.5v11" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </div>
        <div className="flex justify-center pb-1 text-white/40">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M6.8 5.8 10.5 8l-3.7 2.2V5.8z" fill="currentColor" />
          </svg>
        </div>
        <div className="flex justify-center pb-1 text-white/40">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <circle cx="8" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.3" />
            <path d="M3.8 13c0-2 1.9-3.3 4.2-3.3s4.2 1.3 4.2 3.3" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </div>
      </div>

      {/* Feed Grid */}
      <div className="grid grid-cols-3 gap-0.5">
        {FEED.map((p) => (
          <img key={p.src} src={p.src} alt={p.alt} className="aspect-square w-full object-cover" />
        ))}
      </div>
    </div>
  );
}
