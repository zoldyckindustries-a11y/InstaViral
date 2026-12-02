"use client";

import { useState } from "react";
import type { Niche, Plan } from "@/lib/plans";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

const POPULAR_SLUG = "10k";

const OPTIONS: Array<{ value: Niche; label: string; summary: string }> = [
  {
    value: "aleatorio",
    label: "🌍 Real Followers",
    summary: "Real followers delivered fast — quick credibility and social proof at the best price.",
  },
  {
    value: "nichado",
    label: "🎯 Niche-Targeted",
    summary: "Followers from your specific niche — people who engage, comment and buy.",
  },
];

export default function PlansPicker({
  plans,
  initialNiche,
  username,
}: {
  plans: PublicPlan[];
  initialNiche: Niche;
  username?: string;
}) {
  const [niche, setNiche] = useState<Niche>(initialNiche);
  const active = OPTIONS.find((o) => o.value === niche) ?? OPTIONS[0];

  function pick(value: Niche) {
    setNiche(value);
    const params = new URLSearchParams(window.location.search);
    params.set("niche", value);
    window.history.replaceState(null, "", `/plans?${params}`);
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-3 text-center">
        <div role="group" aria-label="Audience type" className="inline-flex rounded-full border border-white/12 bg-white/[0.04] p-1">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={niche === opt.value}
              onClick={() => pick(opt.value)}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                niche === opt.value
                  ? "bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="max-w-md text-sm text-white/60">{active.summary}</p>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => {
          const popular = plan.slug === POPULAR_SLUG;
          return (
            <div
              key={plan.slug}
              className={`relative flex flex-col rounded-2xl bg-[#120e1c] p-6 ${
                popular ? "border-2 border-pink-500/70" : "border border-white/10"
              }`}
            >
              {popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#9333ea] to-[#ec4899] px-3 py-0.5 text-[11px] font-bold">
                  Most popular
                </span>
              )}
              <p className="text-xs font-semibold tracking-wider text-white/45 uppercase">
                {niche === "nichado" ? "Niche" : "Real"}
              </p>
              <p className="tabular mt-3 text-3xl font-extrabold">{plan.followers.toLocaleString("en-US")}</p>
              <p className="text-sm text-white/55">followers</p>
              <div className="my-5 border-t border-white/[0.07] pt-4">
                <p className="tabular text-2xl font-extrabold">
                  ${plan.price.toFixed(2)} <span className="text-xs font-medium text-white/45">USD</span>
                </p>
                <p className="tabular mt-1 text-xs text-white/45">
                  ${(plan.price / (plan.followers / 1000)).toFixed(2)} per 1,000 followers
                </p>
              </div>
              <a
                href={`/order?plan=${plan.slug}&niche=${niche}${username ? `&u=${encodeURIComponent(username)}` : ""}`}
                className={`mt-auto rounded-full py-3 text-center text-sm font-bold transition ${
                  popular
                    ? "bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] text-white hover:opacity-90"
                    : "border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.09]"
                }`}
              >
                Choose plan →
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
