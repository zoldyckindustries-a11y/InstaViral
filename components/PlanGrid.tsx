"use client";

import { useState } from "react";
import type { Niche, Plan } from "@/lib/plans";

const OPTIONS: Array<{ value: Niche; label: string; summary: string }> = [
  {
    value: "aleatorio",
    label: "Mixed audience",
    summary: "Broad global follower mix — ideal for quick social proof and baseline profile momentum.",
  },
  {
    value: "nichado",
    label: "Niche targeted",
    summary: "Audience aligned with your profile topic — suited for creators and niche brands.",
  },
];

const POPULAR_SLUG = "10k";

export default function PlanGrid({ plans }: { plans: Array<Pick<Plan, "slug" | "followers" | "price">> }) {
  const [niche, setNiche] = useState<Niche>("aleatorio");
  const activeOption = OPTIONS.find((o) => o.value === niche) ?? OPTIONS[0];

  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <div
          role="group"
          aria-label="Audience type"
          className="inline-flex w-full max-w-sm rounded-xl border border-[#e6e3dc] bg-[#f1efea] p-1 sm:w-auto sm:max-w-none"
        >
          {OPTIONS.map((opt) => {
            const active = niche === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setNiche(opt.value)}
                aria-pressed={active}
                className={`flex-1 cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold transition-all sm:flex-initial sm:px-5 ${
                  active
                    ? "bg-white text-[#161513] shadow-xs ring-1 ring-black/5"
                    : "text-[#5c5852] hover:text-[#161513]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p className="max-w-lg text-sm text-[#5c5852]">{activeOption.summary}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => {
          const isPopular = plan.slug === POPULAR_SLUG;
          const perThousand = plan.price / (plan.followers / 1000);

          return (
            <div
              key={plan.slug}
              className={`relative flex flex-col justify-between rounded-2xl bg-white p-6 transition-all ${
                isPopular
                  ? "border-2 border-[#161513] shadow-md"
                  : "border border-[#e6e3dc] shadow-xs hover:border-[#c9c3b8] hover:shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">
                    {niche === "nichado" ? "Niche" : "Mixed"}
                  </span>
                  {isPopular && (
                    <span className="rounded-full bg-[#fff1f2] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#e11d48] ring-1 ring-[#fecdd3]">
                      Most popular
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <p className="tabular text-3xl font-extrabold tracking-tight text-[#161513]">
                    {plan.followers.toLocaleString("en-US")}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#5c5852]">followers</p>
                </div>

                <div className="my-5 border-t border-[#f1efea] pt-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="tabular text-2xl font-extrabold text-[#161513]">
                      ${plan.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-[#8a847c]">USD</span>
                  </div>
                  <p className="tabular mt-1 text-xs text-[#8a847c]">
                    ${perThousand.toFixed(2)} per 1,000 followers
                  </p>
                </div>
              </div>

              <a
                href={`/order?plan=${plan.slug}&niche=${niche}`}
                className={isPopular ? "btn-accent w-full" : "btn-primary w-full"}
              >
                Choose plan
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
