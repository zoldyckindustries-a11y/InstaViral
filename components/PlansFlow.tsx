"use client";

import { useEffect, useState } from "react";
import { cachedProfile, cleanUsername, formatCount, lookupProfile, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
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
  TargetIcon,
} from "./Icons";
import LandingShell from "./LandingShell";
import PlansLanding from "./PlansLanding";
import ProfileAvatar from "./ProfileAvatar";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;
type Stage = "ask" | "confirm" | "plans";

const IG_RE = /^[a-z0-9._]{1,30}$/;

export default function PlansFlow({
  plans,
  initialNiche,
  initialUsername,
}: {
  plans: PublicPlan[];
  initialNiche: Niche;
  initialUsername?: string;
}) {
  const [stage, setStage] = useState<Stage>("ask");
  const [input, setInput] = useState(initialUsername ?? "");
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<IgProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // volta direto para os planos se o @ já foi consultado nesta sessão
  useEffect(() => {
    const u = cleanUsername(initialUsername ?? "");
    const cached = u ? cachedProfile(u) : null;
    if (cached?.found && !cached.isPrivate) {
      setUsername(u);
      setProfile(cached);
      setStage("plans");
    }
  }, [initialUsername]);

  async function search(event: React.FormEvent) {
    event.preventDefault();
    const u = cleanUsername(input);
    setError("");
    if (!IG_RE.test(u)) {
      setError("Enter a valid Instagram username (letters, numbers, dots or underscores).");
      return;
    }
    setLoading(true);
    const result = await lookupProfile(u);
    setLoading(false);
    setUsername(u);
    if (!result?.available) {
      // consulta indisponível: segue sem a prévia para não travar a compra
      setProfile(null);
      goToPlans(u);
      return;
    }
    if (!result.found) {
      setError("We couldn't find this profile. Double-check the spelling and try again.");
      return;
    }
    setProfile(result);
    setStage("confirm");
  }

  function goToPlans(u = username) {
    setStage("plans");
    const params = new URLSearchParams(window.location.search);
    params.set("u", u);
    window.history.replaceState(null, "", `/plans?${params}`);
  }

  function changeProfile() {
    setStage("ask");
    setProfile(null);
    setError("");
  }

  if (stage === "plans") {
    return (
      <PlansLanding
        plans={plans}
        niche={initialNiche}
        username={username}
        profile={profile}
        onChangeProfile={changeProfile}
      />
    );
  }

  const isTargeted = initialNiche === "nichado";

  return (
    <LandingShell>
      <section className="mx-auto max-w-[1120px] px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        <div className="flex items-center justify-between gap-2">
          <a
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-white/60 transition hover:text-white"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </a>

          {/* Selected type reminder */}
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-white/80 sm:gap-2 sm:px-3.5 sm:text-xs">
            {isTargeted ? (
              <TargetIcon className="h-3.5 w-3.5 shrink-0 text-pink-400" />
            ) : (
              <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            )}
            <span className="hidden sm:inline">
              {isTargeted ? "Niche-Targeted Followers" : "Real Followers"}
            </span>
            <span className="sm:hidden">{isTargeted ? "Niche-Targeted" : "Real"}</span>
            <a
              href={`/plans?niche=${isTargeted ? "aleatorio" : "nichado"}`}
              className="ml-0.5 text-pink-400 underline-offset-2 hover:underline sm:ml-1"
            >
              Switch
            </a>
          </div>
        </div>

        {/* 3-Step Progress Bar */}
        <div className="mx-auto mt-7 max-w-md">
          <ol className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
            <li className="flex items-center gap-1.5 text-emerald-400">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 ring-1 ring-emerald-500/40">
                <CheckIcon className="h-3 w-3" />
              </span>
              <span className="truncate">Type</span>
            </li>
            <li className="flex items-center justify-center gap-1.5 text-white">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-[10px] font-extrabold text-white">
                2
              </span>
              <span className="truncate">Your Profile</span>
            </li>
            <li className="flex items-center justify-end gap-1.5 text-white/40">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-[10px] font-bold">
                3
              </span>
              <span className="truncate">Package</span>
            </li>
          </ol>
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] transition-all duration-300"
              style={{ width: stage === "confirm" ? "68%" : "48%" }}
            />
          </div>
        </div>

        <div className="mt-8 mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-[-0.035em] sm:text-[2.65rem] sm:leading-tight">
            Connect your{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              Instagram
            </span>
          </h1>
          <p className="mt-2.5 text-sm text-white/60 sm:text-base">
            Enter your public @username to preview your growth and unlock personalized packages.
          </p>
        </div>

        <div className="mx-auto max-w-[440px]">
          {stage === "ask" && (
            <form onSubmit={search} className="glass-panel rounded-3xl p-5 sm:p-8">
              <h2 className="text-center text-xl font-extrabold tracking-tight text-white">
                What&apos;s your Instagram username?
              </h2>
              <p className="mt-1.5 text-center text-sm text-white/55">
                We&apos;ll locate your public profile automatically. No password needed.
              </p>

              <div className="relative mt-6 flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 text-base font-bold text-pink-400/80"
                >
                  @
                </span>
                <input
                  autoFocus
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setError("");
                  }}
                  placeholder="yourprofile"
                  aria-label="Instagram username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-white/15 bg-black/35 py-3.5 pr-4 pl-9 text-base font-medium text-white outline-none transition placeholder:text-white/30 focus:border-pink-500/70 focus:ring-2 focus:ring-pink-500/20"
                />
              </div>

              {error && (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-200">
                  <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{error}</span>
                </p>
              )}

              {loading && (
                <div className="mt-4 rounded-xl border border-purple-500/25 bg-purple-500/[0.08] px-3.5 py-3">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-purple-200">
                    <span className="h-2 w-2 animate-ping rounded-full bg-pink-400" />
                    Scanning public profile &amp; calculating growth preview…
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316]" />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn-gradient-cta btn-sheen mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Locating profile…" : "Find my profile"}
                {!loading && <ArrowRightIcon className="h-4 w-4" />}
              </button>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-white/[0.07] pt-4 text-[11px] font-medium text-white/45">
                <span className="inline-flex items-center gap-1">
                  <LockIcon className="h-3 w-3 text-emerald-400" />
                  Public profile only
                </span>
                <span className="inline-flex items-center gap-1">
                  <BoltIcon className="h-3 w-3 text-amber-400" />
                  Starts in 24h
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheckIcon className="h-3 w-3 text-purple-300" />
                  Zero password
                </span>
              </div>
            </form>
          )}

          {stage === "confirm" && profile && (
            <div className="glass-panel-featured animate-fade-up rounded-3xl p-5 text-center sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <CheckIcon className="h-3 w-3" />
                Profile found · Confirm to continue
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
                    This profile is currently private. Switch it to <strong className="text-white">public</strong> before ordering so followers can be delivered smoothly.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => goToPlans()}
                className="btn-gradient-cta btn-sheen mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-white"
              >
                Yes, that&apos;s me — see packages
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={changeProfile}
                className="mt-3.5 cursor-pointer text-xs font-medium text-white/50 underline-offset-2 transition hover:text-white hover:underline"
              >
                Not your account? Try another username
              </button>
            </div>
          )}
        </div>
      </section>
    </LandingShell>
  );
}
