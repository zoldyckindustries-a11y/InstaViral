"use client";

import { useEffect, useState } from "react";
import { cachedProfile, cleanUsername, formatCount, lookupProfile, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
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
      setError("Enter a valid Instagram username.");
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
      setError("We couldn't find this profile. Check the spelling and try again.");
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

  return (
    <LandingShell>
      <section className="px-4 pt-12 pb-20 sm:px-6">
        <a href="/" className="text-sm font-semibold text-white/55 transition hover:text-white">
          ← Back
        </a>
        <div className="mt-4 mb-7 text-center">
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-[2.6rem] sm:leading-tight">
            Choose your{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              package
            </span>
          </h1>
          <p className="mt-2 text-sm text-white/65">One-time payment in USD · No password · Delivery starts right after payment</p>
        </div>
    <div className="mx-auto max-w-md">
      {stage === "ask" && (
        <form onSubmit={search} className="rounded-3xl border border-white/10 bg-[#120e1c] p-6 sm:p-8">
          <h2 className="text-center text-xl font-extrabold">What&apos;s your Instagram?</h2>
          <p className="mt-1.5 text-center text-sm text-white/55">We&apos;ll find your profile. No password needed.</p>
          <div className="relative mt-6 flex items-center">
            <span aria-hidden="true" className="pointer-events-none absolute left-4 text-base font-semibold text-white/45">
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
              className="w-full rounded-xl border border-white/15 bg-white/[0.05] py-3.5 pr-4 pl-9 text-base text-white outline-none placeholder:text-white/30 focus:border-pink-500/70"
            />
          </div>
          {error && <p className="mt-2.5 text-sm text-amber-300">{error}</p>}
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="mt-5 w-full cursor-pointer rounded-full bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Finding your profile…" : "Find my profile →"}
          </button>
          <p className="mt-3 text-center text-xs text-white/40">🔒 Your profile must be public</p>
        </form>
      )}

      {stage === "confirm" && profile && (
        <div className="animate-fade-up rounded-3xl border border-white/10 bg-[#120e1c] p-6 text-center sm:p-8">
          <p className="text-sm font-semibold text-white/55">Is this you?</p>
          <div className="mt-4 flex justify-center">
            <ProfileAvatar profile={profile} size="h-24 w-24" />
          </div>
          <p className="mt-3 flex items-center justify-center gap-1 text-lg font-extrabold">
            {profile.fullName || `@${username}`}
            {profile.verified && <span className="text-sky-400" aria-label="Verified">✔</span>}
          </p>
          <p className="text-sm text-white/55">@{username}</p>
          <div className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-2 rounded-2xl bg-white/[0.04] py-3">
            {[
              [profile.posts, "posts"],
              [profile.followers, "followers"],
              [profile.following, "following"],
            ].map(([n, label]) => (
              <div key={label as string}>
                <p className="tabular text-base font-extrabold">{n == null ? "—" : formatCount(n as number)}</p>
                <p className="text-[11px] text-white/50">{label}</p>
              </div>
            ))}
          </div>
          {profile.isPrivate && (
            <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              ⚠ This profile is private. Switch it to public before ordering so followers can reach it.
            </p>
          )}
          <button
            type="button"
            onClick={() => goToPlans()}
            className="mt-6 w-full cursor-pointer rounded-full bg-gradient-to-r from-[#9333ea] via-[#ec4899] to-[#f97316] py-3.5 text-sm font-bold text-white transition hover:opacity-90"
          >
            Yes, that&apos;s me — see packages →
          </button>
          <button type="button" onClick={changeProfile} className="mt-3 cursor-pointer text-xs text-white/50 hover:text-white">
            Not you? Try another username
          </button>
        </div>
      )}
    </div>
      </section>
    </LandingShell>
  );
}
