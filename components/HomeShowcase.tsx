"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { SERVICES_CATALOG, type ServiceId } from "@/lib/catalog";
import type { Niche, Plan } from "@/lib/plans";
import { Reveal } from "./Motion";
import { PlatformBadgeIcon } from "./PlatformIcons";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const NICHE_OPTIONS: Array<{ value: Niche; label: string }> = [
  { value: "aleatorio", label: "Real Followers (Mixed)" },
  { value: "nichado", label: "Niche-Targeted Followers" },
];

const HIGHLIGHTS = [
  { label: "Travel", img: "/images/niche-travel.jpg" },
  { label: "Food", img: "/images/niche-lifestyle.jpg" },
  { label: "Photo", img: "/images/niche-photography.jpg" },
  { label: "Style", img: "/images/niche-fashion.jpg" },
  { label: "Studio", img: "/images/hero-studio.jpg" },
];

const FEED_POSTS = [
  { src: "/images/niche-travel.jpg", alt: "Travel post" },
  { src: "/images/niche-lifestyle.jpg", alt: "Lifestyle post" },
  { src: "/images/niche-photography.jpg", alt: "Photography post" },
  { src: "/images/hero-studio.jpg", alt: "Studio post" },
  { src: "/images/niche-fashion.jpg", alt: "Creator post" },
  { src: "/images/verification-studio.jpg", alt: "Verified post" },
];

const FAQ_ITEMS = [
  {
    q: "Do you need my Instagram password?",
    a: "No. We only need your public @username (or public post link). Never share your password with anyone.",
  },
  {
    q: "What is the difference between Real Followers and Niche-Targeted Followers?",
    a: "Real Followers give you fast baseline credibility and social proof at the best price. Niche-Targeted Followers align with your profile topic for stronger engagement and buyer intent.",
  },
  {
    q: "Does my profile need to be public?",
    a: "Yes. Keep your account set to public until your delivery is complete so followers can arrive smoothly.",
  },
  {
    q: "How do I get support with my order?",
    a: `Once payment is approved, you receive a confirmation email with your Order ID. Simply reply to that email or write to ${BRAND.replyTo}.`,
  },
];

export default function HomeShowcase({
  followerPlans,
}: {
  followerPlans: Array<Pick<Plan, "slug" | "followers" | "price">>;
}) {
  const [liveFollowers, setLiveFollowers] = useState(17798);
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceId>("instagram-followers");
  const [niche, setNiche] = useState<Niche>("aleatorio");

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveFollowers((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 1600);
    return () => clearInterval(timer);
  }, []);

  const activeService = SERVICES_CATALOG.find((s) => s.id === selectedServiceId) ?? SERVICES_CATALOG[0];

  function jumpToPlans(serviceId: ServiceId, chosenNiche?: Niche) {
    setSelectedServiceId(serviceId);
    if (chosenNiche) setNiche(chosenNiche);
    const el = document.getElementById("plans");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      {/* Ambient Dark Purple / Magenta / Indigo Radial Glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute -top-36 -left-32 h-[520px] w-[520px] rounded-full bg-fuchsia-700/18 blur-[140px]" />
        <div className="animate-pulse-glow absolute top-28 left-1/2 h-[480px] w-[560px] -translate-x-1/2 rounded-full bg-purple-700/16 blur-[140px]" />
        <div className="absolute top-96 -right-32 h-[460px] w-[460px] rounded-full bg-indigo-600/16 blur-[140px]" />
      </div>

      <SiteHeader onSelectService={(id) => jumpToPlans(id)} />

      <main className="relative z-10">
        {/* Hero + Phone Mockup Centerpiece */}
        <section className="px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-16">
          <div className="mx-auto max-w-4xl text-center">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-white/85 shadow-sm">
              <span aria-hidden="true">🚀</span>
              <span>Over 50,000 happy customers worldwide</span>
            </div>

            <h1
              style={{ animationDelay: "70ms" }}
              className="animate-fade-up mt-5 text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
            >
              Watch your Instagram
              <br />
              <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
                explode with followers
              </span>
            </h1>

            <p
              style={{ animationDelay: "130ms" }}
              className="animate-fade-up mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/60 sm:text-base"
            >
              This is what your profile will look like. Choose the type of followers you want and start now.
            </p>

            {/* Phone Mockup + Floating Notifications */}
            <div
              style={{ animationDelay: "190ms" }}
              className="animate-pop-in relative mx-auto mt-9 flex max-w-2xl flex-col items-center justify-center"
            >
              {/* Floating Notification 1: Top-left */}
              <div className="animate-float-slow z-20 mb-3 flex items-center gap-3 rounded-2xl border border-white/12 bg-[#14111f]/90 px-4 py-2.5 text-left shadow-xl shadow-black/50 backdrop-blur-md sm:absolute sm:top-10 sm:left-2 sm:mb-0 md:left-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300 ring-1 ring-purple-400/30">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <circle cx="8" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M3 15.5C3 13 5 11.5 8 11.5C11 11.5 13 13 13 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M15.5 7.5V10.5M14 9H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <p className="tabular text-xs font-extrabold text-white">+14,320 new followers</p>
                  <p className="text-[11px] text-white/50">right now</p>
                </div>
              </div>

              {/* Phone Frame */}
              <div className="relative z-10 w-[280px] rounded-[2.6rem] border-[6px] border-[#262136] bg-[#0e0b16] p-3.5 text-left shadow-[0_24px_80px_rgba(168,85,247,0.22)] sm:w-[296px]">
                {/* Dynamic Island */}
                <div className="mx-auto mb-2.5 h-3.5 w-20 rounded-full bg-black" aria-hidden="true" />

                {/* Top App Header */}
                <div className="flex items-center justify-between px-1 text-[11px] font-bold text-white">
                  <span className="inline-flex items-center gap-1">
                    <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 text-white/70">
                      <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M5.5 7V5.2C5.5 3.8 6.6 2.8 8 2.8C9.4 2.8 10.5 3.8 10.5 5.2V7" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                    <span>yourinstagram</span>
                  </span>
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 text-white/70">
                    <path d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>

                {/* Avatar + Stats */}
                <div className="mt-3.5 flex items-center justify-between gap-3 px-1">
                  <div className="h-14 w-14 shrink-0 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[2px]">
                    <img
                      src="/images/niche-fashion.jpg"
                      alt="Profile avatar"
                      className="h-full w-full rounded-full border-2 border-[#0e0b16] object-cover"
                    />
                  </div>
                  <div className="grid flex-1 grid-cols-3 text-center">
                    <div>
                      <p className="tabular text-xs font-extrabold text-white">48</p>
                      <p className="text-[10px] text-white/55">posts</p>
                    </div>
                    <div>
                      <p className="tabular text-xs font-extrabold text-white">15.6k</p>
                      <p className="text-[10px] text-white/55">followers</p>
                    </div>
                    <div>
                      <p className="tabular text-xs font-extrabold text-white">243</p>
                      <p className="text-[10px] text-white/55">following</p>
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="mt-2.5 space-y-0.5 px-1 text-[10px] leading-snug">
                  <p className="font-bold text-white">Your Name ✨</p>
                  <p className="text-white/65">Content Creator | 📍 your country</p>
                  <p className="font-semibold text-purple-300">Link in bio 👇</p>
                </div>

                {/* Action Buttons */}
                <div className="mt-3 flex items-center gap-1.5 px-1">
                  <span className="flex-1 rounded-lg bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] py-1.5 text-center text-[10px] font-bold text-white shadow-sm">
                    Follow
                  </span>
                  <span className="flex-1 rounded-lg border border-white/10 bg-white/[0.06] py-1.5 text-center text-[10px] font-semibold text-white">
                    Message
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-[10px] text-white">
                    +
                  </span>
                </div>

                {/* Story Highlights */}
                <div className="mt-3.5 grid grid-cols-5 gap-1.5 px-1 text-center">
                  {HIGHLIGHTS.map((h) => (
                    <div key={h.label} className="flex flex-col items-center">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 p-[1.5px]">
                        <img
                          src={h.img}
                          alt={h.label}
                          className="h-full w-full rounded-full border border-[#0e0b16] object-cover"
                        />
                      </div>
                      <span className="mt-1 text-[9px] text-white/60">{h.label}</span>
                    </div>
                  ))}
                </div>

                {/* Grid Tab Bar */}
                <div className="mt-3 grid grid-cols-3 border-t border-white/10 py-1.5 text-center text-white/60">
                  <span className="flex justify-center text-white">
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                      <rect x="2" y="2" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
                      <rect x="9" y="2" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
                      <rect x="2" y="9" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
                      <rect x="9" y="9" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  </span>
                  <span className="flex justify-center">
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M6.5 6L10.5 8L6.5 10V6Z" fill="currentColor" />
                    </svg>
                  </span>
                  <span className="flex justify-center">
                    <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                      <circle cx="8" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M4 13C4 11 5.8 9.8 8 9.8C10.2 9.8 12 11 12 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>

                {/* 3x2 Photo Grid */}
                <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-b-2xl">
                  {FEED_POSTS.map((post) => (
                    <img
                      key={post.src}
                      src={post.src}
                      alt={post.alt}
                      className="aspect-square w-full object-cover"
                    />
                  ))}
                </div>
              </div>

              {/* Floating Notification 2: Middle-right */}
              <div className="animate-float-alt z-20 mt-3 flex items-center gap-3 rounded-2xl border border-white/12 bg-[#14111f]/90 px-4 py-2.5 text-left shadow-xl shadow-black/50 backdrop-blur-md sm:absolute sm:top-44 sm:right-2 sm:mt-0 md:right-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-500/20 text-pink-400 ring-1 ring-pink-400/30">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path d="M10 16.5C10 16.5 3.5 12 3.5 7.4C3.5 5 5.3 3.5 7.3 3.5C8.6 3.5 9.5 4.2 10 5C10.5 4.2 11.4 3.5 12.7 3.5C14.7 3.5 16.5 5 16.5 7.4C16.5 12 10 16.5 10 16.5Z" />
                  </svg>
                </span>
                <div>
                  <p className="tabular text-xs font-extrabold text-white">+1,247 likes</p>
                  <p className="text-[11px] text-white/50">on your photos</p>
                </div>
              </div>

              {/* Floating Notification 3: Bottom-left */}
              <div className="animate-float-reverse z-20 mt-3 flex items-center gap-3 rounded-2xl border border-white/12 bg-[#14111f]/90 px-4 py-2.5 text-left shadow-xl shadow-black/50 backdrop-blur-md sm:absolute sm:bottom-16 sm:left-0 sm:mt-0 md:left-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <path d="M5 10.5L8.5 14L15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-extrabold text-white">Delivery complete!</p>
                  <p className="text-[11px] text-white/50">100% guaranteed</p>
                </div>
              </div>
            </div>

            {/* Live Progress Counter Bar */}
            <div
              style={{ animationDelay: "260ms" }}
              className="animate-fade-up mx-auto mt-6 flex max-w-md items-center gap-3.5 rounded-2xl border border-white/12 bg-[#13101d]/90 px-4 py-3 text-left shadow-xl"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-purple-300">
                <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                  <path d="M2.5 11.5L6 8L8.5 10.5L13.5 5M13.5 5H10.5M13.5 5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-white/70">Followers growing in real time</p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 transition-all duration-700" />
                </div>
              </div>
              <span className="tabular text-base font-extrabold text-white">
                {liveFollowers.toLocaleString("en-US")}
              </span>
            </div>
          </div>
        </section>

        {/* What Type of Followers Do You Want? Comparison Section */}
        <section id="compare" className="scroll-mt-20 px-4 pt-4 pb-16 sm:px-6 sm:pb-20">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                What type of followers do you want?
              </h2>
              <p className="mt-2 text-xs text-white/60 sm:text-sm">
                Choose below and see the difference each option makes on your profile:
              </p>
            </Reveal>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Left Card: BEST VALUE - Real Followers (Mixed) */}
              <Reveal direction="left">
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#110e1c] shadow-xl shadow-black/40 transition-transform duration-200 hover:-translate-y-1">
                  <div className="border-b border-emerald-500/20 bg-emerald-500/15 py-2 text-center text-[11px] font-extrabold tracking-widest text-emerald-400 uppercase">
                    Best Value
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-xl">
                        🌐
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold text-white">Real Followers</h3>
                        <p className="text-xs text-white/55">Quick credibility boost</p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-white/65 sm:text-[13px]">
                      Real followers delivered fast. Perfect for anyone who wants to{" "}
                      <strong className="font-bold text-white">look bigger</strong>, gain credibility and attract more visitors to their profile.
                    </p>

                    <ul className="mt-6 space-y-4 text-xs">
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">⚡</span>
                        <div>
                          <p className="font-bold text-white">Delivery in up to 24h</p>
                          <p className="text-white/50">Starts arriving right after payment</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">✓</span>
                        <div>
                          <p className="font-bold text-white">100% Real Followers</p>
                          <p className="text-white/50">Real and active accounts, no bots</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">💰</span>
                        <div>
                          <p className="font-bold text-white">Affordable pricing</p>
                          <p className="text-white/50">Starting at $14.90 — best value</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">🛡️</span>
                        <div>
                          <p className="font-bold text-white">Zero account risk</p>
                          <p className="text-white/50">No password · 100% safe</p>
                        </div>
                      </li>
                    </ul>

                    <div className="mt-6 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] px-3.5 py-2.5 text-[11px] text-white/75">
                      <span className="font-bold text-emerald-400">✓ Great for:</span> Building social proof, impressing visitors and growing fast
                    </div>

                    <button
                      type="button"
                      onClick={() => jumpToPlans("instagram-followers", "aleatorio")}
                      className="btn-sheen mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] py-3 text-sm font-bold text-white transition-all hover:border-emerald-400/50 hover:bg-emerald-500/15"
                    >
                      <span>Start growing</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </Reveal>

              {/* Right Card: ★ RECOMMENDED - Niche-Targeted Followers */}
              <Reveal direction="right" delay={90}>
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-fuchsia-500/35 bg-[#120d1d] shadow-xl shadow-fuchsia-950/30 transition-transform duration-200 hover:-translate-y-1">
                  <div className="border-b border-fuchsia-500/20 bg-gradient-to-r from-purple-700/35 via-fuchsia-600/35 to-pink-600/35 py-2 text-center text-[11px] font-extrabold tracking-widest text-pink-300 uppercase">
                    ★ Recommended
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-pink-400/25 bg-gradient-to-br from-purple-500/25 to-pink-500/25 text-xl">
                        🎯
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold text-white">Niche-Targeted Followers</h3>
                        <p className="text-xs text-white/55">Qualified audience that buys</p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-white/65 sm:text-[13px]">
                      Followers from your specific niche — people who{" "}
                      <strong className="font-bold text-white">genuinely care</strong> about what you post, comment, like and buy your products.
                    </p>

                    <ul className="mt-6 space-y-4 text-xs">
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">🔥</span>
                        <div>
                          <p className="font-bold text-white">3x More Engagement</p>
                          <p className="text-white/50">More likes, comments and real reach</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">📈</span>
                        <div>
                          <p className="font-bold text-white">Audience That Buys</p>
                          <p className="text-white/50">Followers ready to become your clients</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">📱</span>
                        <div>
                          <p className="font-bold text-white">Explore Page Reach</p>
                          <p className="text-white/50">Instagram delivers more to your niche</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-pink-500/15 text-pink-400">🎯</span>
                        <div>
                          <p className="font-bold text-white">Targeted for You</p>
                          <p className="text-white/50">Fitness, fashion, business, food and more</p>
                        </div>
                      </li>
                    </ul>

                    <div className="mt-6 rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/[0.07] px-3.5 py-2.5 text-[11px] text-white/75">
                      <span className="font-bold text-pink-300">✦ Great for:</span> Sellers, course creators and creators who want to sell more
                    </div>

                    <button
                      type="button"
                      onClick={() => jumpToPlans("instagram-followers", "nichado")}
                      className="btn-sheen mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-fuchsia-500/35 bg-gradient-to-r from-purple-600/25 via-pink-600/25 to-orange-500/25 py-3 text-sm font-bold text-pink-200 transition-all hover:from-purple-600/40 hover:via-pink-600/40 hover:to-orange-500/40"
                    >
                      <span>Find my audience</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Packages Grid Section (#plans) */}
        <section id="plans" className="scroll-mt-20 border-t border-white/10 bg-[#0b0814]/80 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold tracking-widest text-pink-400 uppercase">
                Select Your Package
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {activeService.title}
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Choose a package size below or switch between Instagram products.
              </p>
            </Reveal>

            {/* Product Tabs */}
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {SERVICES_CATALOG.map((srv) => {
                const active = srv.id === selectedServiceId;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setSelectedServiceId(srv.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all sm:text-sm ${
                      active
                        ? "border-pink-500/50 bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-600/20"
                        : "border-white/10 bg-white/[0.04] text-white/65 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <PlatformBadgeIcon platform={srv.platform} className="h-4 w-4" />
                    <span>{srv.title.replace(/^Buy /, "")}</span>
                  </button>
                );
              })}
            </div>

            {selectedServiceId === "instagram-followers" ? (
              <div key={`followers-${niche}`} className="mt-8">
                <div className="mb-8 flex justify-center">
                  <div
                    role="group"
                    aria-label="Audience type"
                    className="inline-flex rounded-full border border-white/15 bg-white/[0.04] p-1"
                  >
                    {NICHE_OPTIONS.map((opt) => {
                      const active = niche === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setNiche(opt.value)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all sm:px-5 sm:text-sm ${
                            active
                              ? "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white shadow-md"
                              : "text-white/60 hover:text-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {followerPlans.map((plan, idx) => {
                    const isPopular = plan.slug === "10k";
                    const perThousand = plan.price / (plan.followers / 1000);
                    return (
                      <div
                        key={plan.slug}
                        style={{ animationDelay: `${idx * 45}ms` }}
                        className={`animate-pop-in relative flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1.5 ${
                          isPopular
                            ? "border border-pink-500/50 bg-gradient-to-b from-[#1e1430] to-[#120d1d] shadow-xl shadow-pink-500/15"
                            : "border border-white/10 bg-[#120e1c] hover:border-white/25"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold tracking-wider text-white/50 uppercase">
                              {niche === "nichado" ? "Niche" : "Real"}
                            </span>
                            {isPopular && (
                              <span className="rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="tabular mt-3 text-3xl font-extrabold text-white">
                            {plan.followers.toLocaleString("en-US")}
                          </p>
                          <p className="text-sm font-medium text-white/55">followers</p>
                          <div className="my-4 border-t border-white/10 pt-4">
                            <p className="tabular text-2xl font-extrabold text-white">
                              ${plan.price.toFixed(2)}{" "}
                              <span className="text-xs font-semibold text-white/45">USD</span>
                            </p>
                            <p className="tabular mt-0.5 text-xs text-white/45">
                              ${perThousand.toFixed(2)} per 1,000
                            </p>
                          </div>
                        </div>

                        <a
                          href={`/order?plan=${plan.slug}&niche=${niche}`}
                          className={`btn-sheen w-full ${isPopular ? "btn-accent" : "btn-primary"}`}
                        >
                          Choose plan
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div key={selectedServiceId} className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(activeService.tiers ?? []).map((tier, idx) => {
                  const isPopular = idx === 1;
                  const perUnit =
                    tier.quantity >= 1000
                      ? `$${(tier.price / (tier.quantity / 1000)).toFixed(2)} per 1,000`
                      : `$${(tier.price / tier.quantity).toFixed(2)} per ${activeService.unitLabel.replace(/s$/, "")}`;
                  return (
                    <div
                      key={tier.slug}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className={`animate-pop-in flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1.5 ${
                        isPopular
                          ? "border border-pink-500/50 bg-gradient-to-b from-[#1e1430] to-[#120d1d] shadow-xl shadow-pink-500/15"
                          : "border border-white/10 bg-[#120e1c] hover:border-white/25"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold tracking-wider text-white/50 uppercase">
                            {activeService.platform}
                          </span>
                          {isPopular && (
                            <span className="rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="tabular mt-3 text-3xl font-extrabold text-white">
                          {tier.quantity.toLocaleString("en-US")}
                        </p>
                        <p className="text-sm font-medium text-white/55">{activeService.unitLabel}</p>
                        <div className="my-4 border-t border-white/10 pt-4">
                          <p className="tabular text-2xl font-extrabold text-white">
                            ${tier.price.toFixed(2)}{" "}
                            <span className="text-xs font-semibold text-white/45">USD</span>
                          </p>
                          <p className="tabular mt-0.5 text-xs text-white/45">{perUnit}</p>
                        </div>
                      </div>

                      <a
                        href={`/order?service=${activeService.id}&tier=${tier.slug}`}
                        className={`btn-sheen w-full ${isPopular ? "btn-accent" : "btn-primary"}`}
                      >
                        Choose plan
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-white/10 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal className="text-center">
              <p className="text-xs font-bold tracking-widest text-pink-400 uppercase">FAQ</p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">Common questions</h2>
            </Reveal>

            <div className="mt-8 space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <Reveal key={item.q} delay={idx * 50}>
                  <details className="group rounded-2xl border border-white/10 bg-[#120e1c] transition-colors open:border-pink-500/35">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-bold text-white select-none sm:px-6">
                      <span>{item.q}</span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="animate-fade-up border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-white/65 sm:px-6 sm:text-sm">
                      {item.a}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onSelectService={(id) => jumpToPlans(id)} />
    </div>
  );
}
