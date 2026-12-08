"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
import { formatCount, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
import BrandLogo from "./BrandLogo";
import CheckoutModal from "./CheckoutModal";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  BoltIcon,
  CheckIcon,
  ClockIcon,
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
import { InstagramIcon, PaymentBadges, TrustStars } from "./PlatformIcons";
import ProfileAvatar from "./ProfileAvatar";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

const HERO_SLUG = "10k";
const META_ADS_PER_10K = 800; // estimativa do custo de anúncio para 10 mil seguidores

const TIERS: Record<string, { name: string; badge?: "popular" | "deal"; perks: string[] }> = {
  "2k": {
    name: "Starter",
    perks: ["Starts arriving in under 24h", "100% real active profiles", "30-day money-back guarantee"],
  },
  "6k": {
    name: "Growth",
    perks: ["Starts arriving in under 24h", "100% real active profiles", "30-day money-back guarantee"],
  },
  "10k": {
    name: "Pro",
    perks: ["Priority delivery queue", "Natural gradual pacing", "30-day money-back guarantee"],
  },
  "20k": {
    name: "Authority",
    badge: "popular",
    perks: ["Priority delivery queue", "Natural Explore-friendly pacing", "Dedicated order support"],
  },
  "40k": {
    name: "Influencer",
    perks: ["Priority delivery queue", "Natural gradual pacing", "Dedicated order support"],
  },
  "100k": {
    name: "Scale",
    badge: "deal",
    perks: ["VIP staged delivery batches", "Maximum social proof authority", "Dedicated priority support"],
  },
  "200k": {
    name: "Dominance",
    perks: ["VIP staged delivery batches", "Maximum social proof authority", "Dedicated priority support"],
  },
  "400k": {
    name: "Ultimate",
    perks: ["VIP staged delivery batches", "Brand-level authority boost", "Dedicated priority support"],
  },
};

const NICHE_CATEGORIES = [
  "Business & Finance",
  "Fitness & Health",
  "Fashion & Beauty",
  "Lifestyle & Travel",
  "Food & Local",
  "Creators & Art",
];

const TRUST = [
  { icon: ShieldCheckIcon, title: "Zero account risk", sub: "We never log into your account" },
  { icon: BoltIcon, title: "24h delivery start", sub: "Begins right after checkout" },
  { icon: CheckIcon, title: "30-day guarantee", sub: "Full refund if anything goes wrong" },
  { icon: UsersIcon, title: "Real, active accounts", sub: "Authentic profiles, never empty bots" },
  { icon: LockIcon, title: "No password ever", sub: "Only your public @username" },
  { icon: SparklesIcon, title: "One-time payment", sub: "Zero subscriptions or hidden fees" },
];

const REVIEWS = [
  {
    name: "Daniel R.",
    role: "Agency Founder · Austin, TX",
    pack: "+20k Niche",
    before: "1.8k",
    after: "21.8k",
    photo: "/images/social/creator-office.jpg",
    photoPos: "object-[50%_20%]",
    quote:
      "We used to burn $600+ a month on Meta Ads just to look credible to cold traffic. Within 24 hours our profile jumped by 20k and our DM inquiries spiked the same week.",
  },
  {
    name: "Chloe M.",
    role: "Lifestyle & UGC Creator · Miami, FL",
    pack: "+10k Real",
    before: "940",
    after: "10.9k",
    photo: "/images/social/creator-couch.jpg",
    photoPos: "object-[50%_18%]",
    quote:
      "Landed two paid brand collabs right after crossing 10k. Brands literally check your follower count first — setup took 30 seconds with zero password.",
  },
  {
    name: "Maya K.",
    role: "Brand Strategist · London, UK",
    pack: "+6k Niche",
    before: "3.2k",
    after: "9.2k",
    photo: "/images/social/creator-phone.jpg",
    photoPos: "object-[50%_14%]",
    quote:
      "Ordered straight from my phone in less than a minute. Followers started rolling in smoothly that same day and our new posts immediately got more profile visits.",
  },
];

const FAQ = [
  [
    "Will it actually arrive? Is this a scam?",
    "Yes, it arrives. Followers begin arriving within 24 hours after payment clears, and you receive an email confirmation with your Order ID. If anything goes wrong, you're protected by our 30-day money-back guarantee.",
  ],
  [
    "Are these real followers or just bots?",
    "They are real, active accounts — not empty bot profiles. Niche-targeted plans align followers with your profile's topic for stronger social proof and relevance.",
  ],
  [
    "Will my Instagram account get banned or shadowbanned?",
    "No. We never ask for your password or access your login — we only need your public @username. Delivery happens gradually to keep your growth curve natural.",
  ],
  [
    "What if my followers drop after delivery?",
    "Minor natural fluctuation is normal on Instagram. If anything looks off with your order, simply reply to your confirmation email and our support team will take care of you.",
  ],
  [
    "Do I need to give you my Instagram password?",
    "Never. We only need your public @username. Just keep your profile set to public until delivery finishes.",
  ],
  [
    "Is this a subscription? Will I be charged again?",
    "No. Every package is a single one-time payment in USD. You will never be billed again unless you place a new order.",
  ],
];

const PREVIEW_FEED = [
  "/images/feed-1.jpg",
  "/images/feed-2.jpg",
  "/images/feed-3.jpg",
  "/images/feed-4.jpg",
  "/images/feed-5.jpg",
  "/images/feed-6.jpg",
];

const usd = (n: number) => `$${n.toFixed(2)}`;
const shortK = (n: number) => {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
};

export default function PlansLanding({
  plans,
  niche,
  username,
  profile,
  onChangeProfile,
}: {
  plans: PublicPlan[];
  niche: Niche;
  username: string;
  profile: IgProfile | null;
  onChangeProfile: () => void;
}) {
  const [open, setOpen] = useState(0);
  const [selected, setSelected] = useState<PublicPlan | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(NICHE_CATEGORIES[0]);
  const [packagesInView, setPackagesInView] = useState(false);
  const packagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = packagesRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setPackagesInView(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function scrollToPackages(event?: React.MouseEvent) {
    event?.preventDefault();
    packagesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const hero = plans.find((p) => p.slug === HERO_SLUG) ?? plans[0];
  const basePer1k = plans[0] ? plans[0].price / (plans[0].followers / 1000) : 7.45;
  const firstName = (profile?.fullName || "").trim().split(/\s+/)[0];
  const isTargeted = niche === "nichado";
  const typeLabel = isTargeted ? "Niche-Targeted Followers" : "Real Followers";
  const metaAds = Math.round((META_ADS_PER_10K * hero.followers) / 10_000);
  const currentFollowers = profile?.followers ?? null;
  const projectedHeroFollowers = currentFollowers != null ? currentFollowers + hero.followers : null;
  const minPrice = Math.min(...plans.map((p) => p.price));

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#08050f] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#090611]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={onChangeProfile}
              aria-label="Change Instagram username"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/60 transition hover:bg-white/[0.06] hover:text-white sm:w-auto sm:gap-1.5 sm:px-2.5 sm:text-xs sm:font-semibold"
            >
              <ArrowLeftIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Change @</span>
            </button>
            <BrandLogo className="h-[28px] w-auto sm:h-[34px]" />
          </div>

          <nav className="flex shrink-0 items-center gap-6 text-sm font-semibold text-white/65">
            <a href="#how" className="hidden transition hover:text-white md:inline">
              How It Works
            </a>
            <a href="#packages" onClick={scrollToPackages} className="hidden transition hover:text-white md:inline">
              Packages
            </a>
            <a href="#reviews" className="hidden transition hover:text-white md:inline">
              Reviews
            </a>
            <a href="#faq" className="hidden transition hover:text-white md:inline">
              FAQ
            </a>
            <a
              href="#packages"
              onClick={scrollToPackages}
              className="btn-gradient-cta btn-sheen inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-extrabold text-white sm:px-5 sm:text-sm"
            >
              <span className="sm:hidden">Plans</span>
              <span className="hidden sm:inline">See Packages</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-44 left-0 h-[520px] w-[520px] rounded-full bg-fuchsia-700/15 blur-[160px]" />
          <div className="absolute top-32 right-0 h-[440px] w-[520px] rounded-full bg-orange-600/10 blur-[160px]" />
        </div>

        <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 px-4 pt-8 pb-16 sm:px-5 sm:pt-12 sm:pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pt-16 lg:pb-24">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 sm:px-3.5 sm:text-xs">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>100% Real &amp; Active · {typeLabel}</span>
            </div>

            <h1 className="mt-4 text-[1.95rem] leading-[1.08] font-extrabold tracking-[-0.04em] sm:mt-5 sm:text-[3.45rem]">
              {firstName ? `${firstName}, ready` : "Ready"} to add{" "}
              <span className="text-gradient-animated">
                +{shortK(hero.followers)} {isTargeted ? "niche" : "real"} followers
              </span>{" "}
              to{" "}
              <span className="break-all text-white underline decoration-pink-500/60 decoration-2 underline-offset-4">
                @{username}
              </span>
              ?
            </h1>

            <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-white/65 sm:mt-5 sm:text-lg">
              No bots. No fake profiles. Real followers delivered within 24 hours so your account looks{" "}
              <strong className="font-semibold text-white">established, credible</strong> and converts{" "}
              <strong className="font-semibold text-white">more visitors into followers</strong> starting today.
            </p>

            {/* Price Anchor Box */}
            <div className="glass-panel mt-6 max-w-[540px] rounded-2xl p-4 sm:mt-7 sm:p-5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-white/75 sm:gap-2">
                  <ClockIcon className="h-4 w-4 shrink-0 text-white/45" />
                  <span className="truncate">Meta Ads avg. cost</span>
                </span>
                <div className="shrink-0 whitespace-nowrap text-right">
                  <span className="tabular font-extrabold text-red-400 line-through">${metaAds}+</span>
                  <span className="ml-1.5 text-[11px] text-white/40 sm:ml-2 sm:text-xs">for {shortK(hero.followers)}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs sm:text-sm">
                <BrandLogo variant="full" href="" className="h-[22px] w-auto sm:h-[25px]" />
                <div className="shrink-0 whitespace-nowrap text-right">
                  <span className="tabular text-base font-extrabold text-emerald-400 sm:text-lg">{usd(hero.price)}</span>
                  <span className="ml-1.5 text-[11px] text-white/50 sm:ml-2 sm:text-xs">for {shortK(hero.followers)}</span>
                </div>
              </div>
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-1 border-t border-white/[0.08] pt-3 text-xs sm:mt-4 sm:pt-3.5 sm:text-sm">
                <span className="font-medium text-white/60">Savings vs paid ads</span>
                <span className="font-extrabold text-amber-300">
                  Save {usd(metaAds - hero.price)}+ · 24h delivery
                </span>
              </div>
            </div>

            <div className="mt-5 max-w-[540px] sm:mt-6">
              <a
                href="#packages"
                onClick={scrollToPackages}
                className="btn-gradient-cta btn-sheen-auto flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-extrabold text-white sm:py-4 sm:text-base"
              >
                Get my +{shortK(hero.followers)} followers now
                <ArrowRightIcon className="h-4 w-4" />
              </a>
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-white/55 sm:mt-4 sm:gap-x-5 sm:text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  30-day guarantee
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LockIcon className="h-3.5 w-3.5 text-purple-300" />
                  No password
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BoltIcon className="h-3.5 w-3.5 text-amber-400" />
                  24h delivery
                </span>
              </div>
            </div>
          </div>

          {/* Personalized Before -> After Profile Card */}
          <div className="relative mx-auto w-full max-w-[320px] pt-3 sm:max-w-[330px] sm:pt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-purple-600/25 via-pink-500/20 to-orange-500/15 blur-[60px]"
            />

            {/* Floating Growth Badges — kept inside viewport on mobile */}
            <div className="animate-float-slow absolute top-0 right-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-[#0e1f1c]/95 px-3 py-1.5 text-[11px] font-extrabold text-emerald-300 shadow-xl backdrop-blur-md sm:-top-4 sm:-right-6 sm:gap-2 sm:px-3.5 sm:text-xs">
              <CheckIcon className="h-3.5 w-3.5" />
              +{hero.followers.toLocaleString("en-US")} followers
            </div>

            <div className="animate-float-alt hidden sm:inline-flex absolute top-[148px] -left-8 z-20 items-center gap-2 rounded-full border border-white/15 bg-[#161026]/95 px-3.5 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-md">
              <HeartIcon className="h-3.5 w-3.5 text-pink-400" />
              Stronger social proof
            </div>

            <div className="glass-panel-featured relative z-10 overflow-hidden rounded-3xl">
              {/* Top Before -> After bar */}
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-[11px] font-semibold">
                <span className="text-white/55">Growth Projection</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <TrendingUpIcon className="h-3.5 w-3.5" />
                  24h estimate
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-3.5">
                  {profile ? (
                    <ProfileAvatar profile={profile} size="h-14 w-14" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-600/40 to-pink-500/40 text-lg font-extrabold text-white">
                      {username.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-sm font-extrabold text-white">
                      @{username}
                      {profile?.verified && <BadgeCheckIcon className="h-3.5 w-3.5 shrink-0 text-sky-400" />}
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1 text-center">
                      <div>
                        <p className="tabular text-xs font-extrabold text-pink-300">
                          {projectedHeroFollowers != null
                            ? formatCount(projectedHeroFollowers)
                            : `+${shortK(hero.followers)}`}
                        </p>
                        <p className="text-[9.5px] text-white/50">After</p>
                      </div>
                      <div>
                        <p className="tabular text-xs font-extrabold text-white/85">
                          {profile?.following != null ? formatCount(profile.following) : "—"}
                        </p>
                        <p className="text-[9.5px] text-white/50">Following</p>
                      </div>
                      <div>
                        <p className="tabular text-xs font-extrabold text-white/85">
                          {profile?.posts != null ? formatCount(profile.posts) : "—"}
                        </p>
                        <p className="text-[9.5px] text-white/50">Posts</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Before -> After highlight strip */}
                {currentFollowers != null && projectedHeroFollowers != null && (
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-pink-500/25 bg-pink-500/[0.08] px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="text-[10px] font-medium text-white/50 uppercase">Now</p>
                      <p className="tabular font-bold text-white/80">{formatCount(currentFollowers)}</p>
                    </div>
                    <ArrowRightIcon className="h-4 w-4 text-pink-400" />
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-pink-300 uppercase">Projected</p>
                      <p className="tabular text-sm font-extrabold text-white">{formatCount(projectedHeroFollowers)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-0.5 border-t border-white/[0.08] opacity-85">
                {PREVIEW_FEED.map((src, i) => (
                  <img key={src} src={src} alt={`Profile preview tile ${i + 1}`} className="aspect-square w-full object-cover" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="how" className="scroll-mt-20 border-t border-white/[0.06] bg-[#0a0713] px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-xs font-bold tracking-[0.16em] text-pink-400 uppercase">How it works</p>
          <h2 className="mt-3 text-3xl leading-[1.08] font-extrabold tracking-[-0.035em] sm:text-5xl">
            From zero to growing{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              in 3 steps.
            </span>
          </h2>
          <p className="mt-4 text-base text-white/60 sm:text-lg">24 hours. Zero hassle. Zero password.</p>

          <div className="relative mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              [
                "00:00",
                "01",
                "Pick your package",
                "Eight flexible plans from 2,000 to 400,000 followers. Choose the tier that fits your growth goal.",
              ],
              [
                "00:30",
                "02",
                "Confirm your order",
                "Your @username is already linked — no password ever required. Complete your one-time USD checkout securely.",
              ],
              [
                "24:00",
                "03",
                "Watch them arrive",
                "Real followers begin arriving within 24 hours at a natural pace, backed by our 30-day guarantee.",
              ],
            ].map(([time, n, title, text]) => (
              <div key={n} className="glass-panel relative rounded-2xl p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs font-semibold text-pink-400">{n}</span>
                  <span className="font-mono-tech rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/60">
                    {time}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-white">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/65">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* A diferença */}
      <section className="bg-[#0a0713] px-5 pt-6 pb-24">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-center text-xs font-bold tracking-[0.16em] text-pink-400 uppercase">Before &amp; After</p>
          <h2 className="mt-3 text-center text-3xl leading-[1.08] font-extrabold tracking-[-0.035em] sm:text-5xl">
            Real followers{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              change everything.
            </span>
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-7 sm:p-8">
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">
                Without {BRAND.name}
              </p>
              <ul className="mt-6 space-y-4 text-[15px] text-white/55">
                {[
                  "Stuck at a few hundred followers for months",
                  "Great content gets ignored without social proof",
                  "Profile looks new or untested to cold visitors",
                  "Brands and buyers skip over smaller accounts",
                  "Burning hundreds on ads with unpredictable returns",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs text-white/40">
                      ×
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel-featured rounded-3xl p-7 sm:p-8">
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-pink-400 uppercase">
                With {BRAND.name}
              </p>
              <ul className="mt-6 space-y-4 text-[15px] font-semibold text-white">
                {[
                  `+${hero.followers.toLocaleString("en-US")} real followers arriving within 24 hours`,
                  "Instant social proof that works in your favor",
                  "Established, trustworthy first impression for @{username}".replace("@{username}", `@${username}`),
                  "Higher follow-back rate from organic profile visitors",
                  "Faster momentum for brand deals, clients and sales",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Animated Engagement Lift Visual */}
          <div className="glass-panel mt-8 overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-[11px] font-bold tracking-wider text-pink-300 uppercase">
                  <SparklesIcon className="h-3.5 w-3.5" />
                  The Halo Effect
                </span>
                <h3 className="mt-4 text-2xl leading-tight font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
                  Real social proof lifts your{" "}
                  <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                    entire profile engagement
                  </span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
                  When visitors see an active, established follower count on <strong className="text-white">@{username}</strong>, they trust your content faster — leading to more likes, comments, profile clicks and organic follows on every post you publish.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
                  {[
                    ["3x", "Trust signal"],
                    ["24h", "Visible lift"],
                    ["100%", "Safe & private"],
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
        </div>
      </section>

      {/* Planos */}
      <section id="plans" className="scroll-mt-16 border-t border-white/[0.07] bg-[#0f091d] px-4 py-12 sm:px-5 sm:py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-4 py-1.5 text-xs font-bold tracking-[0.12em] text-pink-300 uppercase">
              {isTargeted ? <TargetIcon className="h-3.5 w-3.5" /> : <GlobeIcon className="h-3.5 w-3.5" />}
              {typeLabel}
            </span>

            <h2 className="mt-3.5 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-[2.65rem]">
              Choose your package for <span className="text-pink-400">@{username}</span>
            </h2>
            <p className="mx-auto mt-2.5 max-w-lg text-sm text-white/60 sm:text-base">
              {isTargeted
                ? "Followers aligned with your niche. One-time payment, no password, 30-day guarantee."
                : "Real followers delivered fast. One-time payment, no password, 30-day guarantee."}
            </p>

            {/* Segmented Switcher */}
            <div className="mt-5 inline-flex rounded-full border border-white/12 bg-black/35 p-1">
              <a
                href={`/plans?niche=aleatorio&u=${encodeURIComponent(username)}#packages`}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  !isTargeted
                    ? "bg-white text-[#0b0814] shadow-sm"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <GlobeIcon className="h-3.5 w-3.5" />
                Real Followers
              </a>
              <a
                href={`/plans?niche=nichado&u=${encodeURIComponent(username)}#packages`}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  isTargeted
                    ? "bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] text-white shadow-sm"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <TargetIcon className="h-3.5 w-3.5" />
                Niche-Targeted
              </a>
            </div>
          </div>

          {/* Niche Category Selector when Nichado */}
          {isTargeted && (
            <div className="glass-panel mx-auto mt-6 max-w-[780px] rounded-2xl p-4 text-center sm:p-5">
              <p className="text-xs font-bold tracking-wider text-pink-300 uppercase">
                Select your profile niche for targeting
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {NICHE_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border border-pink-400/60 bg-pink-500/20 text-white shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                          : "border border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8 Pricing Cards */}
          <div
            id="packages"
            ref={packagesRef}
            className="scroll-mt-24 mt-8 grid grid-cols-1 gap-6 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
          >
            {plans.map((plan) => {
              const tier = TIERS[plan.slug] ?? {
                name: plan.slug,
                perks: ["Starts arriving in under 24h", "100% real active profiles", "30-day money-back guarantee"],
              };
              const popular = tier.badge === "popular";
              const deal = tier.badge === "deal";
              const per1k = plan.price / (plan.followers / 1000);
              const savingsPct = Math.round((1 - per1k / basePer1k) * 100);
              const projected = currentFollowers != null ? currentFollowers + plan.followers : null;

              return (
                <div
                  key={plan.slug}
                  className={`relative flex flex-col rounded-3xl p-5 transition duration-200 hover:-translate-y-0.5 sm:p-6 ${
                    popular
                      ? "glass-panel-featured mt-2 border-2 border-[#d946ef] sm:mt-0"
                      : deal
                        ? "glass-panel mt-2 border-2 border-orange-500/80 shadow-[0_20px_50px_-15px_rgba(249,115,22,0.22)] sm:mt-0"
                        : "glass-panel hover:border-white/20"
                  }`}
                >
                  {popular && (
                    <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-lg">
                      <StarIcon className="h-3 w-3" />
                      MOST POPULAR
                    </span>
                  )}
                  {deal && (
                    <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-lg">
                      <FlameIcon className="h-3 w-3" />
                      BEST VALUE
                    </span>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-white/55 uppercase">
                      {tier.name}
                    </p>
                    {savingsPct >= 15 && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                        SAVE {savingsPct}%
                      </span>
                    )}
                  </div>

                  <p className="mt-3">
                    <span className="tabular text-3xl font-extrabold tracking-tight text-white">
                      {plan.followers.toLocaleString("en-US")}
                    </span>{" "}
                    <span className="text-xs font-semibold text-white/55">Followers</span>
                  </p>

                  {projected != null ? (
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-pink-300">
                      <TrendingUpIcon className="h-3.5 w-3.5" />
                      You&apos;ll reach <span className="tabular font-extrabold text-white">{formatCount(projected)}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-white/45">
                      {usd(per1k)} per 1,000 followers
                    </p>
                  )}

                  <div className="mt-4 flex items-baseline justify-between border-y border-white/[0.07] py-3.5">
                    <p
                      className={`tabular text-3xl font-extrabold tracking-tight ${
                        deal
                          ? "text-orange-400"
                          : popular
                            ? "bg-gradient-to-r from-[#c084fc] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent"
                            : "text-white"
                      }`}
                    >
                      {usd(plan.price)}
                    </p>
                    <span className="text-[11px] font-medium text-white/45">
                      {usd(per1k)} / 1k
                    </span>
                  </div>

                  <ul className="mt-4 flex-1 space-y-2.5 text-xs text-white/75">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                          <CheckIcon className="h-2.5 w-2.5" />
                        </span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setSelected(plan)}
                    className={`btn-sheen mt-6 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-3 text-center text-sm font-extrabold text-white transition hover:brightness-110 ${
                      deal
                        ? "bg-gradient-to-r from-orange-500 to-amber-500 shadow-[0_10px_25px_-8px_rgba(249,115,22,0.5)]"
                        : popular
                          ? "btn-gradient-cta"
                          : "border border-white/15 bg-white/[0.07] hover:border-pink-500/50 hover:bg-gradient-to-r hover:from-[#9333ea] hover:via-[#ec4899] hover:to-[#f97316]"
                    }`}
                  >
                    Get {shortK(plan.followers)} followers
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Guarantee Banner — positioned cleanly below pricing cards */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] px-5 py-5 sm:mt-10 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheckIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-emerald-300 sm:text-base">30-Day Money-Back Guarantee</p>
                <p className="text-xs leading-relaxed text-white/65 sm:text-sm">
                  Not satisfied with your delivery? Request a full refund within 30 days — zero risk.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                One-time payment
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                No password
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                24h delivery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Verified Reviews */}
      <section id="reviews" className="scroll-mt-16 border-t border-white/[0.06] bg-[#090612] px-5 py-20">
        <div className="mx-auto max-w-[1180px]">
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-pink-400 uppercase">Verified Results</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
                Trusted by creators &amp; brands{" "}
                <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                  worldwide.
                </span>
              </h2>
            </div>
            <div className="glass-panel inline-flex items-center gap-3 rounded-2xl px-4 py-3">
              <TrustStars />
              <div className="text-left">
                <p className="text-sm font-extrabold text-white">4.9 / 5.0 Average</p>
                <p className="text-[11px] text-white/50">Based on 50,000+ delivered orders</p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <article key={r.name} className="glass-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6">
                <div>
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
                      src={r.photo}
                      alt={r.name}
                      loading="lazy"
                      decoding="async"
                      className={`h-10 w-10 shrink-0 rounded-full object-cover ${r.photoPos} ring-2 ring-pink-500/30`}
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

      {/* Por que confiar */}
      <section className="bg-[#090612] px-5 pt-4 pb-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-center text-xs font-bold tracking-[0.16em] text-pink-400 uppercase">
            Why creators choose {BRAND.name}
          </p>
          <div className="mt-8 grid grid-cols-1 divide-y divide-white/[0.08] border-y border-white/[0.08] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {TRUST.map(({ icon: Icon, title, sub }, i) => (
              <div
                key={title}
                className={`flex items-center gap-4 px-4 py-5 sm:px-5 sm:py-6 ${i % 3 !== 2 ? "lg:border-r lg:border-white/[0.08]" : ""} ${i < 3 ? "lg:border-b lg:border-white/[0.08]" : ""}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-500/25 bg-gradient-to-br from-purple-500/15 to-pink-500/15 text-pink-300">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-white">{title}</p>
                  <p className="mt-0.5 text-xs text-white/55">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 bg-[#090612] px-5 pt-16 pb-24">
        <div className="mx-auto max-w-[760px]">
          <h2 className="text-center text-3xl font-extrabold tracking-[-0.035em] sm:text-5xl">
            Still have doubts?{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              We get it.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-center text-sm text-white/60 sm:text-base">
            Here are the 6 questions everyone asks before ordering. Straight answers — no fluff.
          </p>
          <div className="mt-10 space-y-3">
            {FAQ.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <div
                  key={q}
                  className={`rounded-2xl border bg-[#120c21] transition ${
                    isOpen
                      ? "border-pink-500/45 shadow-[0_0_32px_rgba(236,72,153,0.12)]"
                      : "border-white/[0.08] hover:border-white/15"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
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
                    <div className="flex gap-3 border-t border-white/[0.06] px-4 pt-4 pb-5 text-sm leading-relaxed text-white/70 sm:px-6">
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

      {/* CTA final */}
      <section className="relative overflow-hidden border-t border-pink-500/20 bg-[#0d0818] px-5 py-20 text-center sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-[360px] w-[540px] -translate-x-1/2 rounded-full bg-fuchsia-700/20 blur-[130px]"
        />
        <div className="relative mx-auto max-w-xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Ready to grow{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              @{username}
            </span>
            ?
          </h2>
          <p className="mt-4 text-base text-white/60 sm:text-lg">
            Pick your package and watch real followers start arriving within 24 hours.
          </p>
          <a
            href="#packages"
            onClick={scrollToPackages}
            className="btn-gradient-cta btn-sheen mt-8 inline-flex items-center gap-2 rounded-full px-9 py-4 text-base font-extrabold text-white"
          >
            Choose my package now
            <ArrowRightIcon className="h-4 w-4" />
          </a>
        </div>
      </section>

      {selected && (
        <CheckoutModal
          plan={selected}
          niche={niche}
          username={username}
          profile={profile}
          onClose={() => setSelected(null)}
          onChangeProfile={onChangeProfile}
        />
      )}

      {/* Rodapé */}
      <footer className="border-t border-white/[0.06] bg-[#07040e] px-5 pt-12 pb-24 sm:pb-12">
        <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-5 text-center">
          <BrandLogo variant="mono" href="" className="h-[26px] w-auto opacity-80" />
          <p className="text-xs text-white/55">
            Instagram growth specialists · Support:{" "}
            <a href={`mailto:${BRAND.replyTo}`} className="text-white/80 underline underline-offset-2 hover:text-white">
              {BRAND.replyTo}
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-bold text-white/85">
              <InstagramIcon className="h-4 w-4" />
              {BRAND.handle}
            </span>
            <PaymentBadges />
          </div>
          <p className="text-[11px] text-white/30">
            {BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.
          </p>
        </div>
      </footer>

      {/* Sticky Mobile Bottom CTA Bar (auto-hides while viewing packages or modal) */}
      {!selected && !packagesInView && (
        <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/12 bg-[#0b0716]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">@{username}</p>
              <p className="text-[11px] font-medium text-emerald-400">
                From {usd(minPrice)} · 24h delivery
              </p>
            </div>
            <a
              href="#packages"
              onClick={scrollToPackages}
              className="btn-gradient-cta btn-sheen inline-flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-white"
            >
              Pick Package
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
