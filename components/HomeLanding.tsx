"use client";

import { useEffect, useState } from "react";
import LandingShell from "./LandingShell";
import type { Plan } from "@/lib/plans";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

const HIGHLIGHTS = [
  { label: "Viagem", icon: "✈️" },
  { label: "Food", icon: "🍔" },
  { label: "Gym", icon: "💪" },
  { label: "Fotos", icon: "📸" },
  { label: "Vida", icon: "🌿" },
];

const FEED = [
  { src: "/images/feed-1.jpg", alt: "Mountains above the clouds at sunset" },
  { src: "/images/feed-2.jpg", alt: "Green hills under a cloudy sky" },
  { src: "/images/feed-3.jpg", alt: "Motorcycle rider on the road" },
  { src: "/images/feed-4.jpg", alt: "Boat on a turquoise mountain lake" },
  { src: "/images/feed-5.jpg", alt: "Green valley at sunset" },
  { src: "/images/feed-6.jpg", alt: "Milky way above snowy mountains" },
];

function Feature({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="w-5 shrink-0 text-center text-base leading-5">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-white">{title}</p>
        <p className="mt-0.5 text-xs text-white/55">{text}</p>
      </div>
    </li>
  );
}

export default function HomeLanding({ plans }: { plans: PublicPlan[] }) {
  const [live, setLive] = useState(17798);
  const minPrice = Math.min(...plans.map((p) => p.price));

  useEffect(() => {
    const t = setInterval(() => setLive((v) => v + Math.floor(Math.random() * 3) + 1), 1600);
    return () => clearInterval(t);
  }, []);

  return (
    <LandingShell>
        {/* Hero */}
        <section className="px-4 pt-12 pb-12 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-sm font-semibold text-white/85">
            <span aria-hidden="true">🚀</span> Over 50,000 happy customers worldwide
          </div>

          <h1 className="mt-7 text-4xl font-extrabold tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem] lg:leading-[1.12]">
            Watch your Instagram
            <br />
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              explode with followers
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-white/65 sm:text-lg">
            This is what your profile will look like. Choose the type of followers you want and start now.
          </p>

          {/* Celular + notificações */}
          <div className="relative mx-auto mt-12 flex max-w-[640px] flex-col items-center">
            <Toast className="sm:absolute sm:top-12 sm:left-0" iconBg="bg-purple-500/15 text-purple-300">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <circle cx="7" cy="7" r="3" />
                <circle cx="14" cy="8" r="2.4" opacity=".7" />
                <path d="M1.5 16c0-3 2.5-5 5.5-5s5.5 2 5.5 5z" />
                <path d="M11.5 16c0-1.6-.5-3-1.4-4 .9-.5 2-.8 3.4-.8 2.6 0 4.5 1.7 4.5 4.8z" opacity=".7" />
              </svg>
              <Title>+14330 new followers</Title>
              <Sub>right now</Sub>
            </Toast>

            <Phone />

            <Toast className="sm:absolute sm:top-[245px] sm:-right-[10px]" iconBg="text-pink-500">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M10 17s-7-4.6-7-9.6C3 4.9 4.9 3 7.2 3c1.3 0 2.3.6 2.8 1.5C10.5 3.6 11.5 3 12.8 3 15.1 3 17 4.9 17 7.4 17 12.4 10 17 10 17z" />
              </svg>
              <Title>+1,247 likes</Title>
              <Sub>on your photos</Sub>
            </Toast>

            <Toast className="sm:absolute sm:top-[455px] sm:left-0" iconBg="bg-emerald-500 text-white">
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M5 10.5 8.5 14 15 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <Title>Delivery complete!</Title>
              <Sub>100% guaranteed</Sub>
            </Toast>
          </div>

          {/* Contador ao vivo */}
          <div className="mx-auto mt-6 flex max-w-[480px] items-center gap-4 rounded-2xl border border-white/10 bg-[#130f1e]/90 px-6 py-4 text-left">
            <span aria-hidden="true" className="text-2xl">📈</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white/60">Followers growing in real time</p>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[83%] rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316]" />
              </div>
            </div>
            <span className="tabular text-lg font-extrabold">{live.toLocaleString("en-US")}</span>
          </div>
        </section>

        {/* Tipo de seguidores */}
        <section className="px-4 pb-16 sm:px-6">
          <div className="mx-auto max-w-[960px] text-center">
            <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-[2rem]">
              What type of followers do you want?
            </h2>
            <p className="mt-2 text-sm text-white/65">
              Choose below and see the difference each option makes on your profile:
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 text-left md:grid-cols-2">
              {/* Real Followers */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#120e1c]">
                <div className="bg-[#16302f] py-2 text-center text-[11px] font-extrabold tracking-[0.12em] text-emerald-400">
                  BEST VALUE
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="border-b border-white/[0.07] px-6 pt-5 pb-5">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-2xl">🌍</span>
                      <div>
                        <h3 className="text-lg font-extrabold">Real Followers</h3>
                        <p className="text-xs text-white/55">Quick credibility boost</p>
                      </div>
                    </div>
                    <p className="mt-4 text-[13px] leading-relaxed text-white/65">
                      Real followers delivered fast. Perfect for anyone who wants to{" "}
                      <strong className="text-white">look bigger</strong>, gain credibility and attract more visitors to their profile.
                    </p>
                  </div>
                  <ul className="flex-1 space-y-4 px-6 py-5">
                    <Feature icon="⚡" title="Delivery in up to 24h" text="Starts arriving right after payment" />
                    <Feature icon="✅" title="100% Real Followers" text="Real and active accounts, no bots" />
                    <Feature icon="💰" title="Affordable pricing" text={`Starting at $${minPrice.toFixed(2)} — best value`} />
                    <Feature icon="🛡️" title="Zero account risk" text="No password · 100% safe" />
                  </ul>
                  <div className="bg-black/25 px-6 py-3 text-xs text-white/65">
                    <span className="font-semibold text-emerald-400">✅ Great for:</span>{" "}
                    Building social proof, impressing visitors and growing fast
                  </div>
                  <div className="px-6 pt-1 pb-5">
                    <a
                      href="/plans?niche=aleatorio"
                      className="block w-full rounded-full border border-white/15 bg-white/[0.04] py-3 text-center text-sm font-bold text-white transition hover:bg-white/[0.09]"
                    >
                      Start growing →
                    </a>
                  </div>
                </div>
              </div>

              {/* Niche */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-pink-500/30 bg-[#120e1c]">
                <div className="bg-gradient-to-r from-[#3b1a24] via-[#3d1530] to-[#3a1626] py-2 text-center text-[11px] font-extrabold tracking-[0.12em] text-pink-500">
                  ⭐ RECOMMENDED
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="border-b border-white/[0.07] px-6 pt-5 pb-5">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-2xl">🎯</span>
                      <div>
                        <h3 className="text-lg font-extrabold">Niche-Targeted Followers</h3>
                        <p className="text-xs text-white/55">Qualified audience that buys</p>
                      </div>
                    </div>
                    <p className="mt-4 text-[13px] leading-relaxed text-white/65">
                      Followers from your specific niche — people who{" "}
                      <strong className="text-white">genuinely care</strong> about what you post, comment, like and buy your products.
                    </p>
                  </div>
                  <ul className="flex-1 space-y-4 px-6 py-5">
                    <Feature icon="🔥" title="3x More Engagement" text="More likes, comments and real reach" />
                    <Feature icon="💸" title="Audience That Buys" text="Followers ready to become your clients" />
                    <Feature icon="📊" title="Explore Page Reach" text="Instagram delivers more to your niche" />
                    <Feature icon="🎯" title="Targeted for You" text="Fitness, Fashion, Business, Food and more" />
                  </ul>
                  <div className="bg-black/25 px-6 py-3 text-xs text-white/65">
                    <span className="font-semibold text-pink-500">🌟 Great for:</span>{" "}
                    Sellers, course creators and creators who want to sell more
                  </div>
                  <div className="px-6 pt-1 pb-5">
                    <a
                      href="/plans?niche=nichado"
                      className="block w-full rounded-full border border-white/15 bg-white/[0.04] py-3 text-center text-sm font-bold text-[#c084fc] transition hover:bg-white/[0.09]"
                    >
                      Find my audience →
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
      className={`z-20 my-2 flex min-w-[188px] items-center whitespace-nowrap gap-3 rounded-xl border border-white/10 bg-[#16121f]/95 px-4 py-3 text-left shadow-xl shadow-black/40 ${className}`}
    >
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${iconBg}`}>{icon}</span>
      <div className="min-w-0">{text}</div>
    </div>
  );
}

const Title = ({ children }: { children: React.ReactNode }) => (
  <p className="tabular text-xs font-extrabold tracking-tight text-white">{children}</p>
);
const Sub = ({ children }: { children: React.ReactNode }) => <p className="text-[10px] text-white/50">{children}</p>;

function Phone() {
  return (
    <div className="relative z-10 w-[290px] overflow-hidden rounded-[2.3rem] border-[5px] border-[#2a2a2e] bg-[#121212] text-left shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
      <div aria-hidden="true" className="mx-auto mt-2.5 h-2 w-16 rounded-full bg-[#2a2a2e]" />

      <div className="flex items-center justify-between px-4 pt-4">
        <span aria-hidden="true" className="text-[9px]">🔒</span>
        <span className="text-[13px] font-bold">yourinstagram</span>
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-white/80" fill="none" aria-hidden="true">
          <path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      <div className="mt-3 flex items-center gap-4 px-3">
        <div className="h-[76px] w-[76px] shrink-0 rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[3px]">
          <div className="flex h-full w-full items-center justify-center rounded-full border-[3px] border-[#121212] bg-gradient-to-br from-[#ec4899] to-[#f43f5e]">
            <svg viewBox="0 0 24 24" fill="white" className="h-8 w-8" aria-hidden="true">
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
            </svg>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 text-center">
          {[["48", "posts"], ["15.6k", "followers"], ["243", "following"]].map(([n, l]) => (
            <div key={l}>
              <p className="tabular text-[15px] font-extrabold">{n}</p>
              <p className="text-[9px] text-white/60">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-0.5 px-3 text-[11px] leading-snug">
        <p className="font-bold">Your Name ✨</p>
        <p className="text-white/85">Content Creator | 📍 your country</p>
        <p className="text-white/85">Link in bio 👇</p>
      </div>

      <div className="mt-2.5 flex gap-1.5 px-3">
        <span className="flex-1 rounded-md bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] py-1.5 text-center text-[10px] font-bold">Follow</span>
        <span className="flex-1 rounded-md bg-[#2b2b2e] py-1.5 text-center text-[10px] font-bold">Message</span>
        <span className="flex w-7 items-center justify-center rounded-md bg-[#2b2b2e] text-[8px]">▼</span>
      </div>

      <div className="mt-3 flex gap-3 overflow-hidden px-3">
        {HIGHLIGHTS.map((h) => (
          <div key={h.label} className="flex shrink-0 flex-col items-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#ec4899] text-base">{h.icon}</span>
            <span className="mt-1 text-[8px] text-white/80">{h.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 border-t border-white/10 py-2 text-white/80">
        <svg viewBox="0 0 16 16" className="mx-auto h-4 w-4" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="11" height="11" stroke="currentColor" strokeWidth="1.2" />
          <path d="M2.5 8h11M8 2.5v11" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span aria-hidden="true" className="text-center text-sm leading-4">🔍</span>
        <svg viewBox="0 0 16 16" className="mx-auto h-4 w-4" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-0.5">
        {FEED.map((p) => (
          <img key={p.src} src={p.src} alt={p.alt} className="aspect-square w-full object-cover" />
        ))}
      </div>
    </div>
  );
}
