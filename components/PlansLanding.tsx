"use client";

import { useState } from "react";
import { BRAND } from "@/lib/brand";
import { formatCount, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
import { BrandHexMark } from "./BrandLogo";
import CheckoutModal from "./CheckoutModal";
import ProfileAvatar from "./ProfileAvatar";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

const HERO_SLUG = "10k";
const META_ADS_PER_10K = 800; // estimativa do custo de anúncio para 10 mil seguidores

const TIERS: Record<string, { name: string; badge?: "popular" | "deal" }> = {
  "2k": { name: "Starter" },
  "6k": { name: "Growth" },
  "10k": { name: "Pro" },
  "20k": { name: "Authority", badge: "popular" },
  "40k": { name: "Influencer" },
  "100k": { name: "Scale", badge: "deal" },
  "200k": { name: "Dominance" },
  "400k": { name: "Ultimate" },
};

const FEATURES = ["100% real followers", "Instant delivery", "No password required", "100% safe & secure"];

const TRUST = [
  ["Zero account risk", "We never log into your account"],
  ["24h delivery", "Starts right after payment"],
  ["30-day guarantee", "Refund if anything goes wrong"],
  ["Real, active accounts", "No bots"],
  ["No password ever", "Just your public @username"],
  ["Secure checkout", "Visa · Mastercard · Amex"],
];

const FAQ = [
  [
    "Will it actually arrive? Is this a scam?",
    "Yes, it arrives. Followers start arriving within 24 hours after you complete your order, and you get an email confirmation with your order ID. If anything goes wrong, you're covered by our 30-day money-back guarantee.",
  ],
  [
    "Are these real followers or just bots?",
    "They are real, active accounts — not empty bot profiles. Niche-targeted plans match followers to your profile's topic.",
  ],
  [
    "Will my Instagram account get banned or shadowbanned?",
    "We never ask for your password or log into your account — we only need your public @username. Delivery happens gradually to keep your growth natural.",
  ],
  [
    "What if my followers drop after delivery?",
    "Some natural fluctuation is normal on Instagram. If something is wrong with your order, reply to your confirmation email and our team will help you.",
  ],
  ["Do I need to give you my Instagram password?", "Never. We only need your public @username. Keep your profile public until delivery is complete."],
  ["Is this a subscription? Will I be charged again?", "No. Every plan is a one-time payment. You will never be charged again unless you place a new order."],
];

const TILES = [
  "from-[#a855f7] to-[#ec4899]",
  "from-[#f97316] to-[#fb923c]",
  "from-[#6366f1] to-[#4f46e5]",
  "from-[#ec4899] to-[#f97316]",
  "from-[#7c3aed] to-[#6366f1]",
  "from-[#f97316] to-[#ef4444]",
];

const usd = (n: number) => `$${n.toFixed(2)}`;
const shortK = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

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
  const hero = plans.find((p) => p.slug === HERO_SLUG) ?? plans[0];
  const firstName = (profile?.fullName || "").trim().split(/\s+/)[0];
  const [selected, setSelected] = useState<PublicPlan | null>(null);
  const typeLabel = niche === "nichado" ? "Niche-Targeted Followers" : "Real Followers";
  const metaAds = Math.round((META_ADS_PER_10K * hero.followers) / 10_000);

  return (
    <div className="min-h-screen bg-[#0b0814] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0b0814]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-6">
            <button type="button" onClick={onChangeProfile} className="cursor-pointer text-sm text-white/70 hover:text-white">
              ← Back
            </button>
            <a href="/" aria-label={BRAND.name}>
              <BrandHexMark className="h-8 w-8" />
            </a>
          </div>
          <nav className="flex items-center gap-6 text-sm font-semibold text-white/75">
            <a href="#how" className="hidden hover:text-white sm:inline">How It Works</a>
            <a href="#plans" className="hidden hover:text-white sm:inline">Plans</a>
            <a href="#faq" className="hidden hover:text-white sm:inline">FAQ</a>
            <a href="#plans" className="rounded-full bg-white px-5 py-2 font-bold text-[#ec4899] transition hover:bg-white/90">
              See Plans
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-0 h-[600px] w-[600px] rounded-full bg-fuchsia-700/20 blur-[150px]" />
          <div className="absolute top-40 right-0 h-[500px] w-[600px] rounded-full bg-orange-600/10 blur-[150px]" />
        </div>
        <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 px-5 pt-14 pb-24 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 100% Real &amp; Active Followers
            </span>
            <h1 className="mt-5 text-[2.6rem] leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-[3.6rem]">
              {firstName ? `${firstName}, ready` : "Ready"} to add{" "}
              <span className="bg-gradient-to-r from-[#a855f7] to-[#c084fc] bg-clip-text text-transparent">
                +{shortK(hero.followers)} real
              </span>{" "}
              <span className="bg-gradient-to-r from-[#ec4899] to-[#f97316] bg-clip-text text-transparent">followers</span> to{" "}
              <span className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text break-all text-transparent">@{username}?</span>
            </h1>
            <p className="mt-6 max-w-[500px] text-lg leading-relaxed text-white/60">
              No bots. No fakes. Real followers delivered in up to 24h. Your profile will look{" "}
              <strong className="text-white/90">bigger, more credible</strong> and attract{" "}
              <strong className="text-white/90">far more visitors</strong> — starting today.
            </p>

            <div className="mt-8 max-w-[540px] rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-bold">⚡ Meta Ads:</span>
                <span className="ml-auto font-bold text-red-400 line-through">${metaAds}+</span>
                <span className="w-32 text-right text-xs text-white/45">for {shortK(hero.followers)} followers</span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="font-bold">✨ {BRAND.name}:</span>
                <span className="ml-auto text-base font-extrabold text-[#c084fc]">{usd(hero.price)}</span>
                <span className="w-32 text-right text-xs text-white/45">for {shortK(hero.followers)} followers</span>
              </div>
              <p className="mt-4 border-t border-white/[0.08] pt-4 text-center text-sm text-white/60">
                💰 You save <strong className="text-amber-400">{usd(metaAds - hero.price)}+</strong> — same result, 24h delivery
              </p>
            </div>

            <a
              href="#plans"
              className="mt-6 flex max-w-[540px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] py-4 text-base font-extrabold shadow-[0_6px_0_rgba(88,28,135,0.6)] transition hover:brightness-110"
            >
              🚀 Get my {shortK(hero.followers)} followers
            </a>
            <p className="mt-5 max-w-[540px] text-center text-sm text-white/50">
              🛡️ 30-day refund · 🔒 No password · ⚡ 24h delivery
            </p>
          </div>

          {/* Cartão do perfil */}
          <div className="relative mx-auto w-full max-w-[300px] lg:mr-24">
            <span className="absolute -top-4 -right-6 z-10 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold shadow-lg">
              ✅ +{hero.followers.toLocaleString("en-US")} followers
            </span>
            <span className="absolute top-[120px] -left-10 z-10 rounded-full border border-white/10 bg-[#14101f] px-4 py-2 text-sm font-bold shadow-lg">
              ❤️ +1,200 likes
            </span>
            <span className="absolute top-[200px] -right-4 z-10 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold shadow-lg">
              ✅ Delivery complete!
            </span>
            <div className="-rotate-3 overflow-hidden rounded-3xl border border-white/10 bg-[#17122a] shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
              <div className="flex items-center gap-3 p-4">
                {profile ? <ProfileAvatar profile={profile} size="h-14 w-14" /> : <div className="h-14 w-14 rounded-full bg-white/10" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">@{username}</p>
                  <div className="mt-1 grid grid-cols-3 gap-1 text-center">
                    <div>
                      <p className="tabular text-xs font-extrabold text-[#c084fc]">
                        {profile?.followers != null ? profile.followers.toLocaleString("en-US") : "—"}
                      </p>
                      <p className="text-[9px] text-white/50">Followers</p>
                    </div>
                    <div>
                      <p className="tabular text-xs font-extrabold">{profile?.following != null ? formatCount(profile.following) : "—"}</p>
                      <p className="text-[9px] text-white/50">Following</p>
                    </div>
                    <div>
                      <p className="tabular text-xs font-extrabold">{profile?.posts != null ? formatCount(profile.posts) : "—"}</p>
                      <p className="text-[9px] text-white/50">Posts</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {TILES.map((t, i) => (
                  <div key={i} className={`aspect-square bg-gradient-to-br ${t}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="how" className="scroll-mt-20 bg-[#09070f] px-5 py-24">
        <div className="mx-auto max-w-[1180px]">
          <p className="font-mono text-xs tracking-widest text-[#a78bfa] uppercase">// How it works</p>
          <h2 className="mt-5 text-5xl leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-6xl">
            From zero to
            <br />
            growing
            <br />
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text font-serif font-normal tracking-normal text-transparent italic">
              in 3 steps.
            </span>
          </h2>
          <p className="mt-4 text-lg text-white/60">24 hours. Zero hassle. Zero password.</p>

          <div className="relative mt-20 grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr_0.8fr] md:items-start">
            <div aria-hidden="true" className="absolute top-[30px] right-0 left-[40%] hidden h-px bg-gradient-to-r from-[#a855f7]/50 to-[#f97316]/60 md:block" />
            {[
              ["00:00", "01", "Pick your plan.", `Eight plans, from 2,000 to 400,000 followers. Pick the one that matches your goal.`, "md:mt-0"],
              ["00:30", "02", "Drop your @.", "Just your username — no password, ever. Pay once, securely.", "md:mt-10"],
              ["24:00", "03", "Watch them arrive.", "Real followers, delivered within 24 hours. Done.", "md:mt-20"],
            ].map(([time, n, title, text, offset]) => (
              <div key={n} className={`relative ${offset}`}>
                <span className="ml-6 inline-block border border-white/15 bg-[#0b0814] px-2.5 py-1 font-mono text-[11px] tracking-wider text-white/60">
                  {time}
                </span>
                <div className="rounded-sm border border-[#3b2a6b]/70 bg-[#120c22] px-6 py-7">
                  <p className="font-mono text-xs text-[#a78bfa]">{n}</p>
                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/70">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* A diferença */}
      <section className="bg-[#09070f] px-5 pt-10 pb-28">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-center font-mono text-xs tracking-widest text-[#ec4899] uppercase">// The difference</p>
          <h2 className="mt-5 text-center text-5xl leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-6xl">
            Real followers
            <br />
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text font-serif font-normal tracking-normal text-transparent italic">
              change everything.
            </span>
          </h2>
          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0">
            <div className="md:border-r md:border-white/[0.08] md:pr-12">
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/40 uppercase">Without {BRAND.name}</p>
              <ul className="mt-6 space-y-5 text-[17px] text-white/55">
                <li>A few hundred followers, stuck for months</li>
                <li>Algorithm hides your posts</li>
                <li>Profile looks empty, abandoned</li>
                <li>Visitors leave without following</li>
                <li>You give up before seeing results</li>
              </ul>
            </div>
            <div className="md:pl-12">
              <p className="font-mono text-[11px] tracking-[0.2em] text-[#ec4899] uppercase">With {BRAND.name}</p>
              <ul className="mt-6 space-y-5 text-[17px] font-semibold">
                <li>
                  <span className="font-mono text-[#ec4899]">+{hero.followers.toLocaleString("en-US")}</span> followers in 24 hours
                </li>
                <li>Social proof works in your favor</li>
                <li>Profile looks established, trustworthy</li>
                <li>New visitors follow you too</li>
                <li>You keep growing organically</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Planos */}
      <section id="plans" className="scroll-mt-16 bg-[#110a20] px-5 py-24">
        <div className="mx-auto max-w-[1180px]">
          <div className="text-center">
            <span className="inline-block rounded-full border border-pink-500/30 bg-pink-500/10 px-5 py-1.5 text-xs font-bold tracking-[0.12em] text-pink-400 uppercase">
              {typeLabel} plans
            </span>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em]">Choose your {typeLabel} package</h2>
            <p className="mx-auto mt-3 max-w-md text-base text-[#a39cc4]">
              {niche === "nichado"
                ? "Followers from your niche. Choose the ideal package and start growing now!"
                : "Real followers delivered fast. Choose the ideal package and start growing now!"}
            </p>
            <a
              href={`/plans?niche=${niche === "nichado" ? "aleatorio" : "nichado"}&u=${encodeURIComponent(username)}`}
              className="mt-3 inline-block text-xs font-semibold text-pink-400 underline-offset-2 hover:underline"
            >
              Switch to {niche === "nichado" ? "Real Followers" : "Niche-Targeted Followers"}
            </a>
          </div>

          {/* Meta Ads x nós */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-[#0e0919] p-6">
            <p className="text-center text-sm font-bold tracking-wide text-white/70 uppercase">💡 Why not use Meta Ads?</p>
            <div className="mt-5 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs font-bold text-white/55">Meta Ads</p>
                <p className="mt-1 text-xl font-extrabold text-red-400 line-through">${META_ADS_PER_10K}+</p>
                <p className="text-[11px] text-white/45">for 10,000 followers</p>
                <ul className="mt-3 space-y-1 text-xs text-white/55">
                  <li>⏳ Uncertain results</li>
                  <li>📦 Generic audience</li>
                  <li>🔧 Requires setup</li>
                </ul>
              </div>
              <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/60">VS</span>
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-4">
                <p className="text-xs font-bold text-emerald-400">{BRAND.name}</p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-400">{usd(hero.price)}</p>
                <p className="text-[11px] text-white/45">for 10,000 followers</p>
                <ul className="mt-3 space-y-1 text-xs text-white/70">
                  <li>⚡ Delivery in 24h</li>
                  <li>✅ 100% real followers</li>
                  <li>✅ Zero setup</li>
                </ul>
              </div>
            </div>
            <p className="mt-4 text-center text-sm font-bold text-emerald-400">
              You save up to {usd(META_ADS_PER_10K - hero.price)}+ per 10,000 followers
            </p>
          </div>

          {/* Garantia */}
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-[#0d1a1c] p-6">
            <div className="flex items-center gap-4">
              <span className="text-4xl" aria-hidden="true">🛡️</span>
              <div>
                <p className="text-lg font-extrabold text-emerald-400">30-Day Guarantee</p>
                <p className="text-sm text-white/60">Not happy? Request a full refund within 30 days</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/70">
              <span>✅ Zero risk</span>
              <span>✅ One-time payment</span>
              <span>✅ Secure checkout</span>
            </div>
          </div>

          {/* Cartões */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => {
              const tier = TIERS[plan.slug] ?? { name: plan.slug };
              const popular = tier.badge === "popular";
              const deal = tier.badge === "deal";
              return (
                <div
                  key={plan.slug}
                  className={`relative flex flex-col rounded-3xl bg-[#17112a] p-6 ${
                    popular
                      ? "border-2 border-[#d946ef] shadow-[0_0_40px_rgba(217,70,239,0.25)]"
                      : deal
                        ? "border-2 border-orange-500"
                        : "border border-white/10"
                  }`}
                >
                  {popular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#a855f7] to-[#f97316] px-4 py-1 text-xs font-extrabold whitespace-nowrap">
                      ⭐ MOST POPULAR
                    </span>
                  )}
                  {deal && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-orange-500 px-4 py-1 text-xs font-extrabold whitespace-nowrap">
                      🔥 BEST DEAL
                    </span>
                  )}
                  <p className="text-sm font-extrabold tracking-[0.12em] text-[#a39cc4] uppercase">{tier.name}</p>
                  <p className="mt-3">
                    <span className="tabular text-3xl font-extrabold">{plan.followers.toLocaleString("en-US")}</span>{" "}
                    <span className="text-sm font-semibold text-[#a39cc4]">Followers</span>
                  </p>
                  <p className="text-xs text-white/45">{usd(plan.price / (plan.followers / 1000))} per 1,000 followers</p>
                  <p
                    className={`tabular mt-3 text-3xl font-extrabold ${
                      deal
                        ? "text-orange-400"
                        : plan.followers >= 10_000
                          ? "bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text text-transparent"
                          : "text-white"
                    }`}
                  >
                    {usd(plan.price)}
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#b9b2d6]">
                    {FEATURES.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] text-emerald-400">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setSelected(plan)}
                    className={`mt-6 cursor-pointer rounded-full py-3 text-center text-sm font-extrabold transition hover:brightness-110 ${
                      deal
                        ? "bg-gradient-to-r from-orange-500 to-amber-500"
                        : "bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316]"
                    }`}
                  >
                    Get my followers in 24h →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Por que confiar */}
      <section className="bg-[#09070f] px-5 pt-20 pb-6">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-center font-mono text-xs tracking-widest text-[#a78bfa] uppercase">// Why creators trust {BRAND.name}</p>
          <div className="mt-8 grid grid-cols-1 border-y border-white/[0.08] sm:grid-cols-3">
            {TRUST.map(([title, sub], i) => (
              <div
                key={title}
                className={`flex items-center gap-3.5 px-5 py-6 ${i % 3 !== 2 ? "sm:border-r sm:border-white/[0.08]" : ""} ${i < 3 ? "sm:border-b sm:border-white/[0.08]" : ""}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-xs">✓</span>
                <div>
                  <p className="text-sm font-extrabold">{title}</p>
                  <p className="text-xs text-white/55">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 bg-[#09070f] px-5 pt-24 pb-24">
        <div className="mx-auto max-w-[760px]">
          <h2 className="text-center text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Still have doubts?{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text font-serif font-normal tracking-normal text-transparent italic">
              We get it.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-center text-base text-white/60">
            Here are the 6 questions everyone asks before buying. Real answers — no fluff.
          </p>
          <div className="mt-10 space-y-3">
            {FAQ.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <div
                  key={q}
                  className={`rounded-2xl border bg-[#140c24] transition ${isOpen ? "border-[#7c3aed]/60 shadow-[0_0_30px_rgba(124,58,237,0.15)]" : "border-white/[0.08]"}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-mono text-xs text-[#a78bfa]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-lg font-bold text-[#ec4899]">?</span>
                    <span className="flex-1 text-[15px] font-bold">{q}</span>
                    <span className="text-lg text-[#a78bfa]">{isOpen ? "×" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="flex gap-3 px-6 pb-5 text-sm leading-relaxed text-white/75">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-emerald-500 text-[11px]">✓</span>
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
      <section className="relative overflow-hidden border-t border-pink-500/20 bg-[#0e0b12] px-5 py-24 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[400px] w-[400px] rounded-full bg-fuchsia-800/20 blur-[120px]" />
        <h2 className="relative text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          Ready to{" "}
          <span className="bg-gradient-to-r from-[#fbcfe8] via-[#f472b6] to-[#ec4899] bg-clip-text text-transparent">grow on Instagram?</span>
        </h2>
        <p className="relative mt-4 text-lg font-semibold text-white/60">Pick your package and see your profile grow in 24 hours</p>
        <a
          href="#plans"
          className="relative mt-10 inline-block rounded-full bg-white px-9 py-4 text-lg font-extrabold text-[#ec4899] transition hover:bg-white/90"
        >
          Get my followers now →
        </a>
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
      <footer className="bg-[#110a20] px-5 py-14 text-center">
        <BrandHexMark className="mx-auto h-10 w-10" />
        <p className="mt-4 text-sm text-[#a39cc4]">Instagram growth specialists.</p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#9333ea] via-[#ef4444] to-[#f97316] px-5 py-2 text-sm font-bold">
          📷 {BRAND.handle}
        </span>
        <p className="mt-6 text-xs text-white/30">
          {BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.
        </p>
      </footer>
    </div>
  );
}
