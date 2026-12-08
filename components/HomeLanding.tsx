"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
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

const BOOST_PRESETS = [
  { id: "2k", label: "+2k", add: 2_000, likes: 380, totalLabel: "2.5k" },
  { id: "10k", label: "+10k", add: 10_000, likes: 1_247, totalLabel: "10.5k" },
  { id: "40k", label: "+40k", add: 40_000, likes: 4_820, totalLabel: "40.5k" },
] as const;

const RECENT_ORDERS = [
  { handle: "@sarah.wellness", detail: "ordered +10,000 Niche Followers", ago: "2m ago" },
  { handle: "@marcus.lifts", detail: "ordered +20,000 Niche Followers", ago: "4m ago" },
  { handle: "@studio.luma", detail: "ordered +6,000 Real Followers", ago: "7m ago" },
  { handle: "@chloe.travels", detail: "ordered +10,000 Real Followers", ago: "11m ago" },
];

const PHONE_NOTIFS = [
  { title: "New followers arriving", sub: "Real active accounts · just now", tone: "purple" as const },
  { title: "+184 profile visits", sub: "From Explore & Reels · 1m ago", tone: "pink" as const },
  { title: "Delivery verified", sub: "Gradual natural pace · 100% safe", tone: "emerald" as const },
];

const HOME_REVIEWS = [
  {
    name: "Daniel R.",
    role: "E-commerce Brand · Austin, TX",
    avatar: "/images/social/creator-office.jpg",
    avatarPos: "object-[50%_20%]",
    before: "1.8k",
    after: "21.8k",
    pack: "+20k Niche",
    quote:
      "We used to burn $600+ a month on Meta Ads just to look credible to cold traffic. Within 24h our profile crossed 20k and our DM inquiries jumped the same week.",
  },
  {
    name: "Chloe M.",
    role: "UGC Creator · Miami, FL",
    avatar: "/images/social/creator-couch.jpg",
    avatarPos: "object-[50%_18%]",
    before: "940",
    after: "10.9k",
    pack: "+10k Real",
    quote:
      "Landed two paid brand collabs right after passing 10k. Brands literally check your follower count first — took 30 seconds to order with zero password.",
  },
  {
    name: "Maya K.",
    role: "Fitness Coach · London, UK",
    avatar: "/images/social/creator-phone.jpg",
    avatarPos: "object-[50%_14%]",
    before: "3.2k",
    after: "9.2k",
    pack: "+6k Niche",
    quote:
      "Ordered from my phone in less than a minute. Followers arrived gradually that same day and my new Reels immediately started getting more profile visits.",
  },
];

const HOME_FAQ = [
  [
    "Do I ever need to share my Instagram password?",
    "Never. We only need your public @username so we know where to send your followers. We never ask for login credentials or access to your account.",
  ],
  [
    "Is this safe for my Instagram account?",
    "Yes. Because we never log into your account and deliver followers gradually at a natural pace, your account stays 100% safe and compliant.",
  ],
  [
    "Are these real followers or empty bots?",
    "They are real, active accounts — never empty bot profiles. Choosing Niche-Targeted matches followers even closer to your content category.",
  ],
  [
    "How fast do followers start arriving?",
    "Delivery begins automatically right after checkout confirmation, with followers rolling in within 24 hours.",
  ],
  [
    "Is this a monthly subscription?",
    "No. Every package is a single one-time payment in USD. You will never be charged again unless you decide to place another order.",
  ],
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
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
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
  const [presetIndex, setPresetIndex] = useState(1); // default +10k
  const [orderIndex, setOrderIndex] = useState(0);
  const [notifIndex, setNotifIndex] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [chooseInView, setChooseInView] = useState(false);
  const chooseRef = useRef<HTMLDivElement>(null);

  const minPrice = Math.min(...plans.map((p) => p.price));
  const activePreset = BOOST_PRESETS[presetIndex];
  const activeOrder = RECENT_ORDERS[orderIndex];
  const activeNotif = PHONE_NOTIFS[notifIndex];

  useEffect(() => {
    const t = setInterval(() => {
      setLive((v) => v + Math.floor(Math.random() * 3) + 1);
      setBarPct((p) => (p >= 94 ? 76 : p + 1.5));
    }, 1800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setOrderIndex((i) => (i + 1) % RECENT_ORDERS.length);
    }, 4200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setNotifIndex((i) => (i + 1) % PHONE_NOTIFS.length);
    }, 3400);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = chooseRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setChooseInView(entry.isIntersecting),
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function scrollToChoose(event?: React.MouseEvent) {
    event?.preventDefault();
    chooseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectPreset(index: number) {
    setPresetIndex(index);
    setPopKey((k) => k + 1);
  }

  return (
    <LandingShell>
      {/* Hero */}
      <section className="px-4 pt-8 pb-12 text-center sm:px-6 sm:pt-14 sm:pb-16">
        <div className="mx-auto max-w-[820px]">
          <div
            style={{ animationDelay: "0ms" }}
            className="animate-fade-up inline-flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-white/75 sm:gap-2.5 sm:text-sm"
          >
            <span className="flex -space-x-2">
              {HOME_REVIEWS.map((r) => (
                <img
                  key={r.name}
                  src={r.avatar}
                  alt=""
                  aria-hidden="true"
                  className={`h-6 w-6 rounded-full object-cover ${r.avatarPos} ring-2 ring-[#090611]`}
                />
              ))}
            </span>
            <TrustStars />
            <span>
              <strong className="font-bold text-white">4.9/5</strong> · 50,000+ creators
            </span>
          </div>

          <h1
            style={{ animationDelay: "70ms" }}
            className="animate-fade-up mt-5 text-[2.05rem] leading-[1.07] font-extrabold tracking-[-0.04em] sm:mt-6 sm:text-5xl lg:text-[4rem] lg:leading-[1.04]"
          >
            Watch your Instagram
            <br />
            <span className="text-gradient-animated">explode with followers</span>
          </h1>

          <p
            style={{ animationDelay: "140ms" }}
            className="animate-fade-up mx-auto mt-4 max-w-[530px] text-[15px] leading-relaxed text-white/65 sm:mt-5 sm:text-lg"
          >
            Real, active followers delivered within 24 hours. Preview your profile boost below, pick your follower type and start growing in 60 seconds.
          </p>

          <div
            style={{ animationDelay: "210ms" }}
            className="animate-fade-up mt-6 flex flex-col items-center justify-center gap-3.5 sm:mt-8 sm:flex-row"
          >
            <a
              href="#choose-type"
              onClick={scrollToChoose}
              className="btn-gradient-cta btn-sheen-auto inline-flex min-h-[50px] w-full max-w-[340px] items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-extrabold text-white sm:w-auto sm:text-base"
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

        {/* Interactive Boost Preview Selector */}
        <div
          style={{ animationDelay: "260ms" }}
          className="animate-fade-up mx-auto mt-9 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#120d1d]/90 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:mt-11"
        >
          <span className="pl-2.5 pr-1 text-[11px] font-semibold text-white/50 sm:text-xs">Preview boost:</span>
          {BOOST_PRESETS.map((preset, idx) => {
            const active = idx === presetIndex;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(idx)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? "bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] text-white shadow-[0_4px_16px_rgba(236,72,153,0.4)]"
                    : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Celular + notificações sincronizadas */}
        <div className="relative mx-auto mt-6 flex max-w-[680px] flex-col items-center sm:mt-7">
          {/* Glow dinâmico atrás do celular */}
          <div
            aria-hidden="true"
            className="animate-pulse-glow pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-purple-600/25 via-pink-500/20 to-orange-500/15 blur-[85px]"
          />

          <Toast
            className="hidden sm:flex sm:absolute sm:top-12 sm:left-0 animate-float-slow"
            iconBg="bg-purple-500/20 text-purple-300 ring-1 ring-purple-400/25"
          >
            <UsersIcon className="h-4 w-4" />
            <ToastTitle>+{activePreset.add.toLocaleString("en-US")} new followers</ToastTitle>
            <ToastSub>delivered right now</ToastSub>
          </Toast>

          <Phone
            totalFollowers={activePreset.totalLabel}
            popKey={popKey}
            notif={activeNotif}
            notifKey={notifIndex}
          />

          <Toast
            className="hidden sm:flex sm:absolute sm:top-[245px] sm:-right-2 animate-float-alt"
            iconBg="bg-pink-500/20 text-pink-400 ring-1 ring-pink-400/25"
          >
            <HeartIcon className="h-4 w-4" />
            <ToastTitle>+{activePreset.likes.toLocaleString("en-US")} new likes</ToastTitle>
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

          {/* Compact mobile stat strip synced to preset */}
          <div className="mt-5 grid w-full max-w-[340px] grid-cols-3 gap-2 sm:hidden">
            <div className="rounded-xl border border-white/10 bg-[#140f21]/95 px-2.5 py-2.5 text-center">
              <p key={`m-f-${popKey}`} className="animate-count-pop tabular text-xs font-extrabold text-purple-300">
                +{activePreset.add.toLocaleString("en-US")}
              </p>
              <p className="mt-0.5 text-[10px] text-white/50">Followers</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#140f21]/95 px-2.5 py-2.5 text-center">
              <p key={`m-l-${popKey}`} className="animate-count-pop tabular text-xs font-extrabold text-pink-400">
                +{activePreset.likes.toLocaleString("en-US")}
              </p>
              <p className="mt-0.5 text-[10px] text-white/50">Post Likes</p>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-2.5 text-center">
              <p className="text-xs font-extrabold text-emerald-400">100%</p>
              <p className="mt-0.5 text-[10px] text-white/55">Guaranteed</p>
            </div>
          </div>
        </div>

        {/* Contador ao vivo + pulso de pedidos recentes */}
        <div className="mx-auto mt-6 max-w-[490px] space-y-2.5 sm:mt-7">
          <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left sm:gap-4 sm:px-5 sm:py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pink-500/25 bg-gradient-to-br from-purple-500/20 to-pink-500/15 text-pink-300 sm:h-10 sm:w-10">
              <TrendingUpIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="truncate text-[11px] font-semibold text-white/70 sm:text-xs">
                  Followers delivered in real time
                </p>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] transition-all duration-700 ease-out"
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="tabular text-base font-extrabold text-white sm:text-lg">
                {live.toLocaleString("en-US")}
              </span>
              <p className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">Today</p>
            </div>
          </div>

          {/* Live verified order ticker */}
          <div
            key={orderIndex}
            className="animate-notif-drop flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2 text-left text-[11px] sm:text-xs"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckIcon className="h-3 w-3" />
              </span>
              <p className="truncate text-white/70">
                <strong className="font-bold text-white">{activeOrder.handle}</strong> {activeOrder.detail}
              </p>
            </div>
            <span className="shrink-0 text-[10.5px] font-medium text-white/40">{activeOrder.ago}</span>
          </div>
        </div>

        {/* 4-Metric Authority Strip */}
        <div className="mx-auto mt-8 grid max-w-[780px] grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-4 sm:gap-3.5">
          {[
            ["50,000+", "Orders delivered"],
            ["4.9 / 5", "Verified rating"],
            ["< 24h", "Delivery start"],
            ["0%", "Password needed"],
          ].map(([val, label]) => (
            <div
              key={label}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-3 py-3.5 text-center"
            >
              <p className="tabular text-lg font-extrabold tracking-tight text-white sm:text-xl">{val}</p>
              <p className="mt-0.5 text-[11px] font-medium text-white/50">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tipo de seguidores */}
      <section id="choose-type" className="scroll-mt-10 px-4 pt-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-[960px] text-center">
          <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
            Step 1 of 3 · Select Your Growth Style
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-[2.4rem]">
            What type of followers do you want?
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm text-white/60 sm:text-base">
            Both options deliver 100% real accounts with zero password required. Pick the one that matches your goal:
          </p>

          <div ref={chooseRef} className="scroll-mt-6 mt-8 grid grid-cols-1 gap-6 text-left md:grid-cols-2">
            {/* Real Followers */}
            <div className="glass-panel flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:-translate-y-0.5 hover:border-white/20">
              <div className="flex items-center justify-center gap-1.5 border-b border-emerald-500/20 bg-emerald-500/[0.09] py-2.5 text-[11px] font-extrabold tracking-[0.14em] text-emerald-300 uppercase">
                <BoltIcon className="h-3.5 w-3.5" />
                Best Value · Fast Social Proof
              </div>
              <div className="flex flex-1 flex-col">
                <div className="border-b border-white/[0.07] px-5 pt-6 pb-5 sm:px-7">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <GlobeIcon className="h-6 w-6" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold tracking-tight text-white">Real Followers</h3>
                        <p className="text-xs font-medium text-white/55">Quick credibility &amp; authority</p>
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-white/80">
                      From ${minPrice.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-white/65">
                    Real followers delivered fast. Ideal if you want to{" "}
                    <strong className="font-semibold text-white">look established instantly</strong>, build social proof and turn profile visitors into followers.
                  </p>
                </div>

                <ul className="flex-1 space-y-4 px-5 py-6 sm:px-7">
                  <Feature icon={<BoltIcon className="h-4 w-4" />} title="Delivery in up to 24h" text="Starts arriving right after checkout confirmation" />
                  <Feature icon={<CheckCircleIcon className="h-4 w-4" />} title="100% Real Followers" text="Active, authentic-looking profiles — never empty bots" />
                  <Feature icon={<DollarIcon className="h-4 w-4" />} title="Accessible one-time pricing" text={`Packages from $${minPrice.toFixed(2)} — zero subscription`} />
                  <Feature icon={<ShieldCheckIcon className="h-4 w-4" />} title="Zero account risk" text="No password ever required · 100% safe method" />
                </ul>

                <div className="mx-5 rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3 text-xs leading-relaxed text-white/65 sm:mx-7">
                  <span className="font-bold text-emerald-400">Best for:</span>{" "}
                  Building instant social proof, impressing visitors &amp; growing fast
                </div>

                <div className="px-5 pt-5 pb-6 sm:px-7">
                  <a
                    href="/plans?niche=aleatorio"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.06] py-3.5 text-center text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-white/30 hover:bg-white/[0.12]"
                  >
                    Start growing
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Niche-Targeted */}
            <div className="card-featured-rim relative flex flex-col overflow-hidden rounded-3xl transition duration-200 hover:-translate-y-0.5">
              <div className="flex items-center justify-center gap-1.5 border-b border-pink-500/25 bg-gradient-to-r from-purple-600/25 via-pink-600/25 to-orange-500/25 py-2.5 text-[11px] font-extrabold tracking-[0.14em] text-pink-200 uppercase">
                <StarIcon className="h-3.5 w-3.5 text-amber-300" />
                Most Chosen · Recommended
              </div>
              <div className="flex flex-1 flex-col">
                <div className="border-b border-white/[0.08] px-5 pt-6 pb-5 sm:px-7">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-pink-500/30 bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-pink-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                        <TargetIcon className="h-6 w-6" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold tracking-tight text-white">Niche-Targeted</h3>
                        <p className="text-xs font-medium text-pink-200/75">Qualified audience in your niche</p>
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-pink-500/30 bg-pink-500/15 px-2.5 py-1 text-[11px] font-bold text-pink-200">
                      From ${minPrice.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-white/70">
                    Followers matched to your specific niche — people who{" "}
                    <strong className="font-semibold text-white">genuinely care</strong> about your topic, engage with posts and buy your offers.
                  </p>
                </div>

                <ul className="flex-1 space-y-4 px-5 py-6 sm:px-7">
                  <Feature icon={<FlameIcon className="h-4 w-4" />} tone="accent" title="3x Higher Engagement" text="More relevant likes, comments and profile visits" />
                  <Feature icon={<SparklesIcon className="h-4 w-4" />} tone="accent" title="Buyer-Ready Audience" text="Followers interested in your category and offers" />
                  <Feature icon={<ChartBarIcon className="h-4 w-4" />} tone="accent" title="Stronger Explore Signals" text="Helps Instagram push your posts to similar users" />
                  <Feature icon={<TargetIcon className="h-4 w-4" />} tone="accent" title="Matched to Your Niche" text="Business, Fitness, Fashion, Food, Lifestyle &amp; more" />
                </ul>

                <div className="mx-5 rounded-xl border border-pink-500/20 bg-pink-500/[0.08] px-4 py-3 text-xs leading-relaxed text-white/75 sm:mx-7">
                  <span className="font-bold text-pink-300">Best for:</span>{" "}
                  Brands, creators, coaches &amp; stores looking to convert followers into clients
                </div>

                <div className="px-5 pt-5 pb-6 sm:px-7">
                  <a
                    href="/plans?niche=nichado"
                    className="btn-gradient-cta btn-sheen-auto flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full py-3.5 text-center text-sm font-extrabold text-white"
                  >
                    Find my niche audience
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Compact 3-Step Flow Strip */}
          <div className="glass-panel mt-8 grid grid-cols-1 divide-y divide-white/[0.07] rounded-2xl text-left sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { step: "01", title: "Pick follower type", sub: "Real or niche-targeted audience" },
              { step: "02", title: "Enter your @username", sub: "Public handle only — zero password" },
              { step: "03", title: "Watch growth in 24h", sub: "Protected by our 30-day guarantee" },
            ].map((item) => (
              <div key={item.step} className="flex items-center gap-3.5 px-5 py-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-pink-500/30 bg-pink-500/10 text-xs font-extrabold text-pink-300">
                  {item.step}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-white sm:text-sm">{item.title}</p>
                  <p className="text-[11px] text-white/55">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof — Verified Creator Results */}
      <section id="reviews" className="scroll-mt-10 border-t border-white/[0.06] bg-[#0b0715] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1040px]">
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                Verified Creator Results
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
                Trusted by{" "}
                <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                  50,000+ creators
                </span>{" "}
                worldwide
              </h2>
            </div>
            <div className="glass-panel inline-flex items-center gap-3 rounded-2xl px-4 py-3">
              <TrustStars />
              <div className="text-left">
                <p className="text-sm font-extrabold text-white">4.9 / 5.0 Rating</p>
                <p className="text-[11px] text-white/50">Verified customer feedback</p>
              </div>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOME_REVIEWS.map((r) => (
              <article key={r.name} className="glass-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6">
                <div>
                  {/* Before -> After Growth Pill */}
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-black/30 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="tabular font-semibold text-white/50">{r.before}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 text-pink-400" />
                      <span className="tabular text-sm font-extrabold text-white">{r.after}</span>
                    </div>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-300">
                      {r.pack}
                    </span>
                  </div>

                  <div className="mt-4">
                    <TrustStars />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">&ldquo;{r.quote}&rdquo;</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={r.avatar}
                      alt={r.name}
                      loading="lazy"
                      decoding="async"
                      className={`h-10 w-10 shrink-0 rounded-full object-cover ${r.avatarPos} ring-2 ring-pink-500/30`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{r.name}</p>
                      <p className="truncate text-[11px] text-white/50">{r.role}</p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <BadgeCheckIcon className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Halo Effect — Animated Visual Proof */}
      <section className="px-4 py-14 sm:px-6 sm:py-18">
        <div className="glass-panel mx-auto max-w-[1040px] overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-pink-300 uppercase">
                <SparklesIcon className="h-3.5 w-3.5" />
                Why Social Proof Works
              </span>
              <h2 className="mt-4 text-2xl leading-tight font-extrabold tracking-[-0.03em] text-white sm:text-3xl lg:text-[2.1rem]">
                Bigger authority lifts your{" "}
                <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                  entire profile momentum
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
                People judge an Instagram profile in under 3 seconds. When visitors see an established follower base, they trust your content faster — turning casual profile views into real likes, DMs, clients and organic follows.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
                {[
                  ["3x", "Trust signal"],
                  ["24h", "Visible lift"],
                  ["100%", "Safe method"],
                ].map(([stat, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/[0.08] bg-black/30 px-3 py-3 text-center"
                  >
                    <p className="tabular text-lg font-extrabold text-pink-300 sm:text-xl">{stat}</p>
                    <p className="mt-0.5 text-[10.5px] font-medium text-white/55 sm:text-xs">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <a
                  href="#choose-type"
                  onClick={scrollToChoose}
                  className="inline-flex items-center gap-2 text-sm font-bold text-pink-300 transition hover:text-pink-200"
                >
                  Pick your follower type
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[290px] items-center justify-center sm:max-w-[310px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-purple-600/30 via-pink-500/25 to-orange-500/20 blur-[50px]"
              />
              <div className="relative z-10 overflow-hidden rounded-3xl border border-white/10 bg-black p-1.5 shadow-[0_24px_50px_rgba(0,0,0,0.7)]">
                <img
                  src="/images/social/engagement-demo.jpg"
                  alt="Instagram post receiving real likes, comments and followers"
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-2xl object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee + FAQ */}
      <section id="faq" className="scroll-mt-10 border-t border-white/[0.06] bg-[#0b0715] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[780px]">
          {/* Guarantee Callout */}
          <div className="mb-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheckIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-emerald-300 sm:text-base">30-Day Money-Back Guarantee</p>
                <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
                  Zero risk. One-time USD payment — full refund within 30 days if anything goes wrong.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <CheckIcon className="h-3.5 w-3.5" />
              100% Protected
            </span>
          </div>

          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">Common Questions</p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
              Quick answers before you{" "}
              <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                get started
              </span>
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {HOME_FAQ.map(([q, a], i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={q}
                  className={`rounded-2xl border bg-[#120c21] transition ${
                    isOpen
                      ? "border-pink-500/45 shadow-[0_0_28px_rgba(236,72,153,0.12)]"
                      : "border-white/[0.08] hover:border-white/15"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-4 text-left sm:gap-4 sm:px-6 sm:py-5"
                  >
                    <span className="font-mono-tech text-xs font-semibold text-pink-400">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-sm font-bold text-white sm:text-[15px]">{q}</span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-sm font-bold text-white/75">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="flex gap-3 border-t border-white/[0.06] px-4 pt-3.5 pb-4 text-sm leading-relaxed text-white/70 sm:px-6 sm:pb-5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <CheckIcon className="h-3 w-3" />
                      </span>
                      <p>{a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="relative overflow-hidden border-t border-pink-500/15 px-4 pt-16 pb-24 text-center sm:px-6 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-fuchsia-700/16 blur-[130px]"
        />
        <div className="relative mx-auto max-w-xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
            Ready to grow with{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              {BRAND.name}
            </span>
            ?
          </h2>
          <p className="mt-3 text-sm text-white/60 sm:text-base">
            Start from ${minPrice.toFixed(2)} · No password needed · Real followers arriving in up to 24h.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="/plans?niche=nichado"
              className="btn-gradient-cta btn-sheen-auto inline-flex min-h-[50px] w-full max-w-[320px] items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white sm:w-auto"
            >
              Get Niche-Targeted Followers
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <a
              href="/plans?niche=aleatorio"
              className="inline-flex min-h-[48px] w-full max-w-[320px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-7 py-3.5 text-sm font-bold text-white transition hover:border-white/30 hover:bg-white/[0.1] sm:w-auto"
            >
              Start with Real Followers
            </a>
          </div>
        </div>
      </section>

      {/* Sticky Mobile Bottom CTA Bar (appears after scrolling past Hero, hides when choice cards are in view) */}
      {showStickyCta && !chooseInView && (
        <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/12 bg-[#0b0716]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">Real IG Followers</p>
              <p className="text-[11px] font-medium text-emerald-400">
                From ${minPrice.toFixed(2)} · No password
              </p>
            </div>
            <a
              href="#choose-type"
              onClick={scrollToChoose}
              className="btn-gradient-cta inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-white"
            >
              Get Started
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </LandingShell>
  );
}

function Toast({ className = "", iconBg, children }: { className?: string; iconBg: string; children: React.ReactNode }) {
  const [icon, ...text] = Array.isArray(children) ? children : [children];
  return (
    <div
      className={`z-20 items-center gap-3 whitespace-nowrap rounded-2xl border border-white/12 bg-[#140f22]/94 px-4 py-3 text-left shadow-[0_18px_40px_rgba(0,0,0,0.55)] backdrop-blur-md ${className}`}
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

function Phone({
  totalFollowers,
  popKey,
  notif,
  notifKey,
}: {
  totalFollowers: string;
  popKey: number;
  notif: { title: string; sub: string; tone: "purple" | "pink" | "emerald" };
  notifKey: number;
}) {
  const dotTone =
    notif.tone === "emerald"
      ? "bg-emerald-400"
      : notif.tone === "pink"
        ? "bg-pink-400"
        : "bg-purple-400";

  return (
    <div className="relative z-10 w-full max-w-[288px] overflow-hidden rounded-[2.45rem] border-[5px] border-[#2c2838] bg-[#0f0e13] text-left shadow-[0_32px_90px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,255,255,0.08)] sm:max-w-[294px] sm:rounded-[2.6rem]">
      {/* Dynamic Island */}
      <div aria-hidden="true" className="mx-auto mt-2.5 h-5 w-24 rounded-full bg-black ring-1 ring-white/[0.06]" />

      {/* Live iOS Notification Pill inside phone */}
      <div className="px-3 pt-2.5">
        <div
          key={notifKey}
          className="animate-notif-drop flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#1c1728]/95 px-3 py-2 shadow-lg"
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotTone}`} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10.5px] font-extrabold text-white">{notif.title}</p>
            <p className="truncate text-[9px] font-medium text-white/55">{notif.sub}</p>
          </div>
        </div>
      </div>

      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-2.5">
        <div className="flex items-center gap-1">
          <span className="text-[13px] font-extrabold tracking-tight text-white">yourinstagram</span>
          <BadgeCheckIcon className="h-3.5 w-3.5 text-sky-400" />
        </div>
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-white/80" fill="none" aria-hidden="true">
          <path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Profile Header */}
      <div className="mt-3 flex items-center gap-4 px-3.5">
        <div className="h-[70px] w-[70px] shrink-0 rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[2.5px]">
          <div className="flex h-full w-full items-center justify-center rounded-full border-[3px] border-[#0f0e13] bg-gradient-to-br from-[#9333ea] via-[#ec4899] to-[#f43f5e]">
            <svg viewBox="0 0 24 24" fill="white" className="h-7 w-7 opacity-95" aria-hidden="true">
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
            </svg>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 text-center">
          <div>
            <p className="tabular text-[14.5px] font-extrabold text-white">48</p>
            <p className="text-[9.5px] text-white/55">posts</p>
          </div>
          <div>
            <p
              key={`phone-f-${popKey}`}
              className="animate-count-pop tabular text-[14.5px] font-extrabold text-pink-300"
            >
              {totalFollowers}
            </p>
            <p className="text-[9.5px] text-white/55">followers</p>
          </div>
          <div>
            <p className="tabular text-[14.5px] font-extrabold text-white">243</p>
            <p className="text-[9.5px] text-white/55">following</p>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="mt-2.5 space-y-0.5 px-3.5 text-[11px] leading-snug">
        <p className="font-bold text-white">Your Brand</p>
        <p className="text-white/75">Creator &amp; Entrepreneur · Worldwide</p>
        <p className="font-medium text-sky-400">yourlink.com</p>
      </div>

      {/* Action Buttons */}
      <div className="mt-2.5 flex gap-1.5 px-3.5">
        <span className="flex-1 rounded-lg bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] py-1.5 text-center text-[10.5px] font-bold text-white">
          Follow
        </span>
        <span className="flex-1 rounded-lg bg-white/[0.1] py-1.5 text-center text-[10.5px] font-bold text-white/90">
          Message
        </span>
      </div>

      {/* Story Highlights */}
      <div className="mt-3 flex gap-3 overflow-hidden px-3.5">
        {HIGHLIGHTS.map((h) => (
          <div key={h.label} className="flex shrink-0 flex-col items-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[1.5px]">
              <span className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${h.tint} border-2 border-[#0f0e13] text-[9.5px] font-bold text-white/85`}>
                {h.label.slice(0, 2).toUpperCase()}
              </span>
            </span>
            <span className="mt-1 text-[8.5px] font-medium text-white/75">{h.label}</span>
          </div>
        ))}
      </div>

      {/* Grid Tabs */}
      <div className="mt-2.5 grid grid-cols-3 border-t border-white/10 py-1.5 text-white/70">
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
