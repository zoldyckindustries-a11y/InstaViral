"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
import { cleanUsername, formatCount, lookupProfile, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
import BrandLogo from "./BrandLogo";
import CheckoutModal from "./CheckoutModal";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  BoltIcon,
  CheckIcon,
  GlobeIcon,
  LockIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TargetIcon,
  TrendingUpIcon,
} from "./Icons";
import { PaymentBadges, TrustStars } from "./PlatformIcons";
import ProfileAvatar from "./ProfileAvatar";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

type Stage =
  | "goal"
  | "pain"
  | "category"
  | "audience"
  | "target"
  | "username"
  | "confirm"
  | "analyzing"
  | "result";

const IG_RE = /^[a-z0-9._]{1,30}$/;
const META_ADS_PER_10K = 800;

const STAGE_PROGRESS: Record<Stage, number> = {
  goal: 14,
  pain: 28,
  category: 44,
  audience: 60,
  target: 76,
  username: 88,
  confirm: 94,
  analyzing: 98,
  result: 100,
};

const GOALS = [
  {
    id: "credibility",
    title: "Build instant credibility & social proof",
    sub: "Make visitors trust my profile in under 3 seconds",
    diagnosis: "closing the 3-second credibility gap so cold visitors trust and follow you immediately",
  },
  {
    id: "clients",
    title: "Attract more buyers, leads & clients",
    sub: "Turn profile visits into DMs, inquiries and sales",
    diagnosis: "building high-trust social proof that converts profile visitors into real DMs and buyers",
  },
  {
    id: "brands",
    title: "Unlock brand deals & sponsorships",
    sub: "Pass the follower benchmark brands check first",
    diagnosis: "crossing the follower threshold brands and agencies look for before offering paid collabs",
  },
  {
    id: "reach",
    title: "Break out of stagnant reach",
    sub: "Give my posts the momentum they deserve",
    diagnosis: "igniting stronger social signals so every new post and Reel earns more attention",
  },
] as const;

const PAINS = [
  {
    id: "small",
    title: "My follower count still looks too small",
    sub: "People check my profile, then leave without following",
    fix: "Jumping past the 'small account' barrier stops profile visitors from bouncing.",
  },
  {
    id: "reach",
    title: "Good content, barely any traction",
    sub: "I post consistently but growth feels painfully slow",
    fix: "Pairing your content with immediate authority lifts profile visit-to-follow conversion.",
  },
  {
    id: "ads",
    title: "Meta Ads cost way too much",
    sub: "Spending hundreds of dollars for uncertain results",
    fix: "Get the same social proof lift in 24 hours for a fraction of what paid ads burn.",
  },
  {
    id: "competitors",
    title: "Smaller competitors look bigger than me",
    sub: "Accounts with weaker content win trust just on numbers",
    fix: "Level the playing field overnight and position your profile as the obvious authority.",
  },
] as const;

const CATEGORIES = [
  "Business & Brand",
  "Creator / Influencer",
  "Coach / Consultant",
  "E-commerce / Store",
  "Fitness & Lifestyle",
  "Personal / Other",
] as const;

const TARGETS = [
  {
    id: "growth",
    label: "+2,000 to +6,000 followers",
    sub: "Fast credibility lift for emerging accounts",
    recommendedSlug: "6k",
    badge: null,
  },
  {
    id: "pro",
    label: "+10,000 followers",
    sub: "Break the 10k authority milestone overnight",
    recommendedSlug: "10k",
    badge: "MOST CHOSEN",
  },
  {
    id: "authority",
    label: "+20,000 to +40,000 followers",
    sub: "Serious authority for sales & paid brand deals",
    recommendedSlug: "20k",
    badge: "HIGHEST ROI",
  },
  {
    id: "scale",
    label: "+100,000+ followers",
    sub: "Market-leader presence and maximum authority",
    recommendedSlug: "100k",
    badge: null,
  },
] as const;

const TIER_NAMES: Record<string, string> = {
  "2k": "Starter",
  "6k": "Growth",
  "10k": "Pro",
  "20k": "Authority",
  "40k": "Influencer",
  "100k": "Scale",
  "200k": "Dominance",
  "400k": "Ultimate",
};

const QUICK_REVIEWS = [
  {
    name: "Daniel R.",
    role: "Agency Founder · Austin, TX",
    avatar: "/images/social/creator-office.jpg",
    pos: "object-[50%_20%]",
    jump: "1.8k → 21.8k",
    quote:
      "Within 24h our profile crossed 20k and cold prospects started taking our brand seriously immediately. Zero password, super smooth.",
  },
  {
    name: "Chloe M.",
    role: "UGC Creator · Miami, FL",
    avatar: "/images/social/creator-couch.jpg",
    pos: "object-[50%_18%]",
    jump: "940 → 10.9k",
    quote:
      "Landed two paid brand collabs right after crossing 10k. The quiz matched me with the exact package I needed.",
  },
  {
    name: "Maya K.",
    role: "Fitness Coach · London, UK",
    avatar: "/images/social/creator-phone.jpg",
    pos: "object-[50%_14%]",
    jump: "3.2k → 9.2k",
    quote:
      "Ordered from my phone in under a minute. Followers arrived steadily that same day and my profile visits jumped.",
  },
];

const RESULT_FAQ = [
  [
    "Do you ever need my Instagram password?",
    "Never. We only use your public @username to deliver followers. We never log into your account.",
  ],
  [
    "How quickly does delivery begin?",
    "Followers start arriving within 24 hours after payment clears, delivered gradually for natural-looking growth.",
  ],
  [
    "Is this a one-time payment or subscription?",
    "100% one-time payment in USD. No subscription, no recurring charges, backed by our 30-day money-back guarantee.",
  ],
];

const usd = (n: number) => `$${n.toFixed(2)}`;
const shortK = (n: number) => {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
};

export default function QuizFlow({ plans }: { plans: PublicPlan[] }) {
  const [stage, setStage] = useState<Stage>("goal");
  const [goalId, setGoalId] = useState<string>(GOALS[0].id);
  const [painId, setPainId] = useState<string>(PAINS[0].id);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [niche, setNiche] = useState<Niche>("nichado");
  const [recommendedSlug, setRecommendedSlug] = useState<string>("10k");

  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<IgProfile | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const [analyzeStep, setAnalyzeStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<PublicPlan | null>(null);
  const [openFaq, setOpenFaq] = useState(0);

  const allPlansRef = useRef<HTMLDivElement>(null);

  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0];
  const pain = PAINS.find((p) => p.id === painId) ?? PAINS[0];
  const recommended = plans.find((p) => p.slug === recommendedSlug) ?? plans.find((p) => p.slug === "10k") ?? plans[0];
  const basePer1k = plans[0] ? plans[0].price / (plans[0].followers / 1000) : 7.45;

  const isTargeted = niche === "nichado";
  const typeLabel = isTargeted ? "Niche-Targeted Followers" : "Real Followers";
  const firstName = (profile?.fullName || "").trim().split(/\s+/)[0];
  const currentFollowers = profile?.followers ?? null;
  const projectedFollowers = currentFollowers != null ? currentFollowers + recommended.followers : null;
  const metaAdsEst = Math.round((META_ADS_PER_10K * recommended.followers) / 10_000);
  const basePct =
    currentFollowers != null && projectedFollowers
      ? Math.min(78, Math.max(10, Math.round((currentFollowers / projectedFollowers) * 100)))
      : 22;

  // Scroll smoothly to top on stage change so mobile users always see the new question cleanly
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  // Staged diagnostic animation (~2.5s) before revealing personalized plan
  useEffect(() => {
    if (stage !== "analyzing") return;
    setAnalyzeStep(0);
    const t1 = setTimeout(() => setAnalyzeStep(1), 700);
    const t2 = setTimeout(() => setAnalyzeStep(2), 1450);
    const t3 = setTimeout(() => setStage("result"), 2350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [stage]);

  function goBack() {
    if (stage === "pain") setStage("goal");
    else if (stage === "category") setStage("pain");
    else if (stage === "audience") setStage("category");
    else if (stage === "target") setStage("audience");
    else if (stage === "username") setStage("target");
    else if (stage === "confirm") setStage("username");
    else if (stage === "result") setStage("username");
  }

  async function handleLookup(event: React.FormEvent) {
    event.preventDefault();
    const u = cleanUsername(input);
    setLookupError("");
    if (!IG_RE.test(u)) {
      setLookupError("Enter a valid Instagram username (letters, numbers, dots or underscores).");
      return;
    }
    setLookupBusy(true);
    const result = await lookupProfile(u);
    setLookupBusy(false);
    setUsername(u);

    if (!result?.available) {
      setProfile(null);
      setStage("analyzing");
      return;
    }
    if (!result.found) {
      setLookupError("We couldn't find this profile. Double-check the spelling and try again.");
      return;
    }
    setProfile(result);
    setStage("confirm");
  }

  const showBack = stage !== "goal" && stage !== "analyzing";
  const progress = STAGE_PROGRESS[stage];

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip bg-[#090611] text-white">
      {/* Studio Ambient Lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-52 left-1/2 h-[500px] w-[720px] -translate-x-1/2 rounded-full bg-fuchsia-700/15 blur-[160px]" />
        <div className="absolute top-[420px] -right-40 h-[420px] w-[420px] rounded-full bg-orange-600/10 blur-[150px]" />
      </div>

      {/* Distraction-Free Quiz Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#090611]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            {showBack && (
              <button
                type="button"
                onClick={goBack}
                aria-label="Previous step"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/60 transition hover:bg-white/[0.06] hover:text-white"
              >
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
            )}
            <BrandLogo href="/quiz" className="h-[26px] w-auto sm:h-[32px]" />
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-white/60 sm:text-xs">
            <LockIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span className="hidden sm:inline">No password required · 100% safe</span>
            <span className="sm:hidden">No password · Safe</span>
          </div>
        </div>

        {/* Continuous Progress Bar */}
        {stage !== "result" && (
          <div className="h-[3px] w-full bg-white/[0.06]">
            <div
              className="h-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </header>

      {/* QUIZ STAGES (1 -> 7) */}
      {stage !== "result" && (
        <main className="relative z-10 mx-auto max-w-[540px] px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
          {/* Step 1: Goal */}
          {stage === "goal" && (
            <div key="goal" className="animate-fade-up">
              <div className="flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-white/75">
                  <TrustStars />
                  <span>
                    <strong className="font-bold text-white">4.9/5</strong> · 50,000+ plans built
                  </span>
                </div>
                <p className="mt-4 text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Question 1 of 5 · 60-Second Plan Builder
                </p>
                <h1 className="mt-2.5 text-[1.75rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  What is your <span className="text-gradient-animated">#1 goal</span> on Instagram right now?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  Answer 5 quick questions to unlock a personalized growth plan for your profile.
                </p>
              </div>

              <div className="mt-7 space-y-3">
                {GOALS.map((item) => (
                  <QuizOption
                    key={item.id}
                    title={item.title}
                    sub={item.sub}
                    selected={goalId === item.id}
                    onClick={() => {
                      setGoalId(item.id);
                      setStage("pain");
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Pain Amplification */}
          {stage === "pain" && (
            <div key="pain" className="animate-fade-up">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Question 2 of 5 · Current Bottleneck
                </p>
                <h1 className="mt-2.5 text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  What&apos;s holding your profile back <span className="text-gradient-animated">the most</span> today?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  Be honest — this helps us size the right momentum boost for your account.
                </p>
              </div>

              <div className="mt-7 space-y-3">
                {PAINS.map((item) => (
                  <QuizOption
                    key={item.id}
                    title={item.title}
                    sub={item.sub}
                    selected={painId === item.id}
                    onClick={() => {
                      setPainId(item.id);
                      setStage("category");
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Profile Category */}
          {stage === "category" && (
            <div key="category" className="animate-fade-up">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Question 3 of 5 · Your Niche
                </p>
                <h1 className="mt-2.5 text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  What type of account are you{" "}
                  <span className="text-gradient-animated">growing</span>?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  We match follower profiles so your audience looks authentic to your space.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setStage("audience");
                    }}
                    className={`glass-panel group flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-pink-500/50 ${
                      category === cat ? "border-pink-500/45 bg-pink-500/[0.08]" : ""
                    }`}
                  >
                    <span className="text-sm font-bold text-white">{cat}</span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 text-white/35 transition group-hover:translate-x-0.5 group-hover:text-pink-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Audience Preference (Niche vs Real) */}
          {stage === "audience" && (
            <div key="audience" className="animate-fade-up">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Question 4 of 5 · Audience Quality
                </p>
                <h1 className="mt-2.5 text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  Which follower style fits your{" "}
                  <span className="text-gradient-animated">{category}</span> profile?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  Both use 100% real active accounts with zero password required.
                </p>
              </div>

              <div className="mt-7 space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setNiche("nichado");
                    setStage("target");
                  }}
                  className="card-featured-rim group w-full cursor-pointer rounded-3xl p-5 text-left transition hover:-translate-y-0.5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/35 bg-pink-500/15 px-3 py-1 text-[10.5px] font-extrabold tracking-wider text-pink-200 uppercase">
                      <StarIcon className="h-3 w-3 text-amber-300" />
                      Recommended · Higher Engagement
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-pink-300 transition group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-3.5 flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-pink-500/30 bg-pink-500/15 text-pink-300">
                      <TargetIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold text-white">Niche-Targeted Followers</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/65">
                        Real accounts aligned with <strong className="text-white">{category}</strong> for stronger engagement &amp; buyer trust.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNiche("aleatorio");
                    setStage("target");
                  }}
                  className="glass-panel group w-full cursor-pointer rounded-3xl p-5 text-left transition hover:-translate-y-0.5 hover:border-white/25 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10.5px] font-extrabold tracking-wider text-emerald-300 uppercase">
                      <BoltIcon className="h-3 w-3" />
                      Best Value · Fast Social Proof
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" />
                  </div>
                  <div className="mt-3.5 flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] text-emerald-300">
                      <GlobeIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold text-white">Real Followers (Fast Boost)</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/60">
                        Real active accounts delivered fast to build immediate social proof and look bigger overnight.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Growth Target */}
          {stage === "target" && (
            <div key="target" className="animate-fade-up">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Question 5 of 5 · Target Milestone
                </p>
                <h1 className="mt-2.5 text-[1.7rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  How many new followers would{" "}
                  <span className="text-gradient-animated">transform</span> your profile?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  We&apos;ll calculate your projected Before → After count and savings vs Meta Ads.
                </p>
              </div>

              <div className="mt-7 space-y-3">
                {TARGETS.map((item) => (
                  <QuizOption
                    key={item.id}
                    title={item.label}
                    sub={item.sub}
                    badge={item.badge ?? undefined}
                    selected={recommendedSlug === item.recommendedSlug}
                    onClick={() => {
                      setRecommendedSlug(item.recommendedSlug);
                      setStage("username");
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Username Input */}
          {stage === "username" && (
            <div key="username" className="animate-fade-up">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.16em] text-emerald-400 uppercase">
                  Final Step · Unlock Your Personalized Plan
                </p>
                <h1 className="mt-2.5 text-[1.75rem] leading-[1.12] font-extrabold tracking-[-0.035em] sm:text-4xl">
                  Where should we send your{" "}
                  <span className="text-gradient-animated">growth plan</span>?
                </h1>
                <p className="mt-2.5 text-sm text-white/60">
                  Enter your public Instagram @username so we can calculate your exact Before → After projection.
                </p>
              </div>

              <form onSubmit={handleLookup} className="glass-panel mt-7 rounded-3xl p-5 sm:p-7">
                <label htmlFor="quiz-ig-handle" className="block text-xs font-bold tracking-wider text-white/80 uppercase">
                  Instagram username
                </label>
                <div className="relative mt-2.5 flex items-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 text-base font-bold text-pink-400/85"
                  >
                    @
                  </span>
                  <input
                    id="quiz-ig-handle"
                    autoFocus
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      setLookupError("");
                    }}
                    placeholder="yourprofile"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-white/15 bg-black/35 py-3.5 pr-4 pl-9 text-base font-medium text-white outline-none transition placeholder:text-white/30 focus:border-pink-500/70 focus:ring-2 focus:ring-pink-500/20"
                  />
                </div>

                {lookupError && (
                  <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-200">
                    <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>{lookupError}</span>
                  </p>
                )}

                {lookupBusy && (
                  <div className="mt-4 rounded-xl border border-purple-500/25 bg-purple-500/[0.08] px-3.5 py-3">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-purple-200">
                      <span className="h-2 w-2 animate-ping rounded-full bg-pink-400" />
                      Locating public profile…
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={lookupBusy || !input.trim()}
                  className="btn-gradient-cta btn-sheen-auto mt-5 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                >
                  {lookupBusy ? "Checking profile…" : "Build my growth plan"}
                  {!lookupBusy && <ArrowRightIcon className="h-4 w-4" />}
                </button>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-white/[0.07] pt-4 text-[11px] font-medium text-white/45">
                  <span className="inline-flex items-center gap-1">
                    <LockIcon className="h-3 w-3 text-emerald-400" />
                    No password ever
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BoltIcon className="h-3 w-3 text-amber-400" />
                    Public profile only
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheckIcon className="h-3 w-3 text-purple-300" />
                    30-day guarantee
                  </span>
                </div>
              </form>
            </div>
          )}

          {/* Step 6b: Confirm Fetched Profile */}
          {stage === "confirm" && profile && (
            <div key="confirm" className="glass-panel-featured animate-fade-up rounded-3xl p-6 text-center sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <CheckIcon className="h-3 w-3" />
                Profile located · Confirm to generate plan
              </span>

              <div className="mt-5 flex justify-center">
                <ProfileAvatar profile={profile} size="h-24 w-24" />
              </div>

              <p className="mt-3.5 flex items-center justify-center gap-1.5 text-lg font-extrabold text-white">
                {profile.fullName || `@${username}`}
                {profile.verified && <BadgeCheckIcon className="h-4 w-4 text-sky-400" />}
              </p>
              <p className="text-sm font-medium text-white/55">@{username}</p>

              <div className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-2 rounded-2xl border border-white/[0.08] bg-black/30 py-3.5">
                {[
                  [profile.posts, "posts"],
                  [profile.followers, "followers"],
                  [profile.following, "following"],
                ].map(([n, label]) => (
                  <div key={label as string}>
                    <p className="tabular text-base font-extrabold text-white">
                      {n == null ? "—" : formatCount(n as number)}
                    </p>
                    <p className="text-[11px] font-medium text-white/50">{label}</p>
                  </div>
                ))}
              </div>

              {profile.isPrivate && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-left text-xs leading-relaxed text-amber-200">
                  <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    This profile is private. Switch it to <strong className="text-white">public</strong> before ordering so followers can be delivered smoothly.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setStage("analyzing")}
                className="btn-gradient-cta btn-sheen-auto mt-6 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-white sm:text-base"
              >
                Yes, build my custom plan
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfile(null);
                  setStage("username");
                }}
                className="mt-3.5 cursor-pointer text-xs font-medium text-white/50 underline-offset-2 transition hover:text-white hover:underline"
              >
                Not you? Enter another @username
              </button>
            </div>
          )}

          {/* Step 7: Animated Analyzer */}
          {stage === "analyzing" && (
            <div key="analyzing" className="glass-panel animate-fade-up rounded-3xl p-6 text-center sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/30 bg-pink-500/15 text-pink-300">
                <SparklesIcon className="h-7 w-7 animate-pulse" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
                Building plan for <span className="text-pink-400">@{username}</span>
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Tailoring your {typeLabel.toLowerCase()} strategy for {category}…
              </p>

              <div className="mt-6 space-y-3 text-left">
                {[
                  `Analyzing @${username} public profile metrics`,
                  `Matching ${typeLabel} pool for ${category}`,
                  `Calculating 24h growth projection & Meta Ads savings`,
                ].map((label, idx) => {
                  const done = analyzeStep > idx;
                  const active = analyzeStep === idx;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-semibold transition sm:text-sm ${
                        done
                          ? "border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-200"
                          : active
                            ? "border-pink-500/35 bg-pink-500/[0.08] text-white"
                            : "border-white/[0.06] bg-white/[0.02] text-white/40"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          done
                            ? "bg-emerald-500/25 text-emerald-300"
                            : active
                              ? "bg-pink-500/25 text-pink-300"
                              : "bg-white/[0.06] text-white/30"
                        }`}
                      >
                        {done ? <CheckIcon className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </span>
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      )}

      {/* RESULT SCREEN — PERSONALIZED GROWTH PLAN + DIRECT CHECKOUT */}
      {stage === "result" && (
        <main className="relative z-10 mx-auto max-w-[1040px] px-4 pt-8 pb-28 sm:px-6 sm:pt-12 sm:pb-20">
          {/* Personalized Result Header */}
          <div className="animate-fade-up text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-emerald-300 uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Custom Growth Plan Ready · @{username}
            </span>
            <h1 className="mt-4 text-[1.95rem] leading-[1.08] font-extrabold tracking-[-0.04em] sm:text-5xl">
              {firstName ? `${firstName}, here’s` : "Here’s"} your custom{" "}
              <span className="text-gradient-animated">+{shortK(recommended.followers)} plan</span>
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              Built for <strong className="text-white">{category}</strong> accounts focused on {goal.diagnosis}.
            </p>
          </div>

          {/* 2-Column Plan Hero: Left = Diagnosis & Projection, Right = #1 Recommended Checkout Card */}
          <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Left: Profile Before -> After + Tailored Diagnosis */}
            <div className="glass-panel rounded-3xl p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
                <div className="flex min-w-0 items-center gap-3.5">
                  {profile ? (
                    <ProfileAvatar profile={profile} size="h-14 w-14" />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600/40 to-pink-500/40 text-lg font-extrabold text-white">
                      {username.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-base font-extrabold text-white">
                      {profile?.fullName || `@${username}`}
                      {profile?.verified && <BadgeCheckIcon className="h-4 w-4 shrink-0 text-sky-400" />}
                    </p>
                    <p className="truncate text-xs font-medium text-white/55">
                      @{username} · {category}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStage("username")}
                  className="shrink-0 cursor-pointer text-xs font-semibold text-pink-400 hover:underline"
                >
                  Change @
                </button>
              </div>

              {/* Before -> After Visual Bar */}
              <div className="mt-5 rounded-2xl border border-pink-500/25 bg-pink-500/[0.06] p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-white/45 uppercase">Current</p>
                    <p className="tabular mt-0.5 text-lg font-extrabold text-white/80">
                      {currentFollowers != null ? formatCount(currentFollowers) : "Current base"}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300">
                    <TrendingUpIcon className="h-3.5 w-3.5" />+{shortK(recommended.followers)}
                  </span>
                  <div className="text-right">
                    <p className="text-[10px] font-bold tracking-wider text-pink-300 uppercase">Projected (24h)</p>
                    <p className="tabular mt-0.5 text-xl font-extrabold text-white">
                      {projectedFollowers != null
                        ? formatCount(projectedFollowers)
                        : `+${recommended.followers.toLocaleString("en-US")}`}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-white/25" style={{ width: `${basePct}%` }} />
                  <div
                    className="h-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316]"
                    style={{ width: `${100 - basePct}%` }}
                  />
                </div>
              </div>

              {/* Personalized Takeaways from their Quiz Answers */}
              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-white/[0.07] bg-black/25 p-4">
                  <p className="text-[10.5px] font-extrabold tracking-wider text-pink-300 uppercase">
                    Your #1 Bottleneck Identified
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">{pain.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/65">{pain.fix}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/[0.07] bg-black/25 p-3.5">
                    <p className="text-[10px] font-bold tracking-wider text-white/45 uppercase">Recommended Style</p>
                    <p className="mt-1 text-xs font-extrabold text-white sm:text-sm">{typeLabel}</p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-black/25 p-3.5">
                    <p className="text-[10px] font-bold tracking-wider text-white/45 uppercase">Meta Ads Savings</p>
                    <p className="mt-1 text-xs font-extrabold text-emerald-400 sm:text-sm">
                      Save {usd(Math.max(0, metaAdsEst - recommended.price))}+
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: #1 Recommended Package Card with Instant Checkout */}
            <div className="card-featured-rim relative rounded-3xl p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase">
                  <StarIcon className="h-3 w-3" />
                  Best Match For @{username}
                </span>
                <span className="font-mono-tech text-xs font-semibold text-white/55 uppercase">
                  {TIER_NAMES[recommended.slug] ?? recommended.slug}
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-3 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="tabular text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    +{recommended.followers.toLocaleString("en-US")}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-pink-200/80">{typeLabel}</p>
                </div>
                <div className="text-right">
                  <p className="tabular text-xs font-bold text-red-400 line-through">
                    Meta Ads: ${metaAdsEst}+
                  </p>
                  <p className="tabular text-3xl font-extrabold text-emerald-400 sm:text-4xl">
                    {usd(recommended.price)}
                  </p>
                  <p className="text-[10.5px] font-medium text-white/50">One-time USD payment</p>
                </div>
              </div>

              <ul className="mt-5 space-y-3 text-sm text-white/85">
                {[
                  `Matched for ${category} accounts`,
                  "Starts arriving within 24 hours at a natural pace",
                  "100% real, active profiles — never empty bots",
                  "Zero password required · 100% account safe",
                  "Covered by our 30-day money-back guarantee",
                ].map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span className="text-[13.5px]">{perk}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setSelectedPlan(recommended)}
                className="btn-gradient-cta btn-sheen-auto mt-6 flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-4 text-base font-extrabold text-white"
              >
                Activate my +{shortK(recommended.followers)} plan
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <div className="mt-4 flex flex-col items-center gap-2.5">
                <PaymentBadges />
                <button
                  type="button"
                  onClick={() => allPlansRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="cursor-pointer text-xs font-semibold text-white/55 underline-offset-2 transition hover:text-white hover:underline"
                >
                  Want a smaller or larger package? See all 8 options ↓
                </button>
              </div>
            </div>
          </div>

          {/* All 8 Packages Selector (in case lead wants another tier or audience type) */}
          <section ref={allPlansRef} className="scroll-mt-20 mt-14 border-t border-white/[0.07] pt-12">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-pink-400 uppercase">
                  Customize Your Package
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Or pick any other size for @{username}
                </h2>
              </div>

              {/* Live Audience Toggle */}
              <div className="inline-flex rounded-full border border-white/12 bg-black/35 p-1">
                <button
                  type="button"
                  onClick={() => setNiche("aleatorio")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                    !isTargeted ? "bg-white text-[#0b0814]" : "text-white/60 hover:text-white"
                  }`}
                >
                  <GlobeIcon className="h-3.5 w-3.5" />
                  Real Followers
                </button>
                <button
                  type="button"
                  onClick={() => setNiche("nichado")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                    isTargeted
                      ? "bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <TargetIcon className="h-3.5 w-3.5" />
                  Niche-Targeted
                </button>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((plan) => {
                const isRec = plan.slug === recommended.slug;
                const per1k = plan.price / (plan.followers / 1000);
                const savingsPct = Math.round((1 - per1k / basePer1k) * 100);
                const proj = currentFollowers != null ? currentFollowers + plan.followers : null;

                return (
                  <div
                    key={plan.slug}
                    className={`relative flex flex-col rounded-2xl p-5 transition hover:-translate-y-0.5 ${
                      isRec ? "card-featured-rim" : "glass-panel hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-semibold text-white/50 uppercase">
                        {TIER_NAMES[plan.slug] ?? plan.slug}
                      </span>
                      {isRec ? (
                        <span className="rounded-full bg-pink-500/20 px-2 py-0.5 text-[10px] font-extrabold text-pink-300">
                          YOUR MATCH
                        </span>
                      ) : savingsPct >= 15 ? (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                          SAVE {savingsPct}%
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-2.5">
                      <span className="tabular text-2xl font-extrabold text-white">
                        {plan.followers.toLocaleString("en-US")}
                      </span>{" "}
                      <span className="text-xs font-semibold text-white/55">Followers</span>
                    </p>
                    <p className="mt-1 text-xs text-pink-300/90">
                      {proj != null ? `Reaches ${formatCount(proj)} followers` : `${usd(per1k)} / 1,000`}
                    </p>

                    <div className="mt-3 flex items-baseline justify-between border-t border-white/[0.07] pt-3">
                      <span className="tabular text-2xl font-extrabold text-white">{usd(plan.price)}</span>
                      <span className="text-[11px] text-white/45">{usd(per1k)} / 1k</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPlan(plan)}
                      className={`mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold text-white transition ${
                        isRec
                          ? "btn-gradient-cta"
                          : "border border-white/15 bg-white/[0.06] hover:border-pink-500/50 hover:bg-pink-500/20"
                      }`}
                    >
                      Select +{shortK(plan.followers)}
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Compact Social Proof */}
          <section className="mt-14 border-t border-white/[0.07] pt-12">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {QUICK_REVIEWS.map((r) => (
                <article key={r.name} className="glass-panel flex flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <TrustStars />
                      <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300">
                        {r.jump}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-white/75 sm:text-sm">&ldquo;{r.quote}&rdquo;</p>
                  </div>
                  <div className="mt-4 flex items-center gap-3 border-t border-white/[0.07] pt-3.5">
                    <img
                      src={r.avatar}
                      alt={r.name}
                      loading="lazy"
                      decoding="async"
                      className={`h-9 w-9 shrink-0 rounded-full object-cover ${r.pos} ring-2 ring-pink-500/30`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{r.name}</p>
                      <p className="truncate text-[10.5px] text-white/50">{r.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Compact FAQ */}
          <section className="mx-auto mt-12 max-w-[740px]">
            <div className="space-y-2.5">
              {RESULT_FAQ.map(([q, a], i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={q}
                    className={`rounded-2xl border bg-[#120c21] transition ${
                      isOpen ? "border-pink-500/45" : "border-white/[0.08]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
                    >
                      <span className="text-sm font-bold text-white">{q}</span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-sm font-bold text-white/75">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="border-t border-white/[0.06] px-4 pt-3 pb-4 text-xs leading-relaxed text-white/70 sm:px-5 sm:text-sm">
                        {a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Sticky Mobile Claim Bar */}
          {!selectedPlan && (
            <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/12 bg-[#0b0716]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
              <div className="mx-auto flex max-w-md items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-white">
                    +{shortK(recommended.followers)} for @{username}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-400">
                    {usd(recommended.price)} · One-time USD
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(recommended)}
                  className="btn-gradient-cta inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  Claim Plan
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {selectedPlan && (
            <CheckoutModal
              plan={selectedPlan}
              niche={niche}
              username={username}
              profile={profile}
              onClose={() => setSelectedPlan(null)}
              onChangeProfile={() => {
                setSelectedPlan(null);
                setProfile(null);
                setStage("username");
              }}
            />
          )}
        </main>
      )}

      {/* Compliant Minimal Footer */}
      <footer
        className={`relative z-10 border-t border-white/[0.06] bg-[#07040e] px-5 pt-8 text-center text-xs text-white/40 ${
          stage === "result" ? "pb-24 sm:pb-8" : "pb-8"
        }`}
      >
        <div className="mx-auto flex max-w-[1040px] flex-col items-center justify-between gap-4 sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-1.5 sm:items-start">
            <BrandLogo variant="mono" href="" className="h-[20px] w-auto opacity-75" />
            <p className="text-[11px] text-white/45">
              Support:{" "}
              <a href={`mailto:${BRAND.replyTo}`} className="text-white/75 underline underline-offset-2 hover:text-white">
                {BRAND.replyTo}
              </a>
            </p>
            <p className="text-[10.5px] text-white/30">
              {BRAND.name} is not affiliated with, sponsored by, or endorsed by Instagram or Meta.
            </p>
          </div>
          <PaymentBadges />
        </div>
      </footer>
    </div>
  );
}

function QuizOption({
  title,
  sub,
  badge,
  selected,
  onClick,
}: {
  title: string;
  sub: string;
  badge?: string;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`glass-panel group flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-3.5 rounded-2xl px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-pink-500/50 sm:px-5 ${
        selected ? "border-pink-500/45 bg-pink-500/[0.08]" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-extrabold text-white sm:text-[15px]">{title}</p>
          {badge && (
            <span className="rounded-full border border-pink-500/35 bg-pink-500/15 px-2 py-0.5 text-[9.5px] font-extrabold tracking-wider text-pink-200 uppercase">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-white/55">{sub}</p>
      </div>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/45 transition group-hover:border-pink-500/40 group-hover:bg-pink-500/15 group-hover:text-pink-300">
        <ArrowRightIcon className="h-4 w-4" />
      </span>
    </button>
  );
}
