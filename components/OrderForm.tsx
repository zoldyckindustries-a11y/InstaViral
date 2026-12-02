"use client";

import { useEffect, useState } from "react";
import { cleanUsername, lookupProfile } from "@/lib/ig-profile";

interface Profile {
  available: boolean;
  found?: boolean;
  username?: string;
  fullName?: string;
  isPrivate?: boolean;
  verified?: boolean;
  followers?: number | null;
  photo?: string | null;
}

interface OrderFormProps {
  planSlug?: string;
  niche?: string;
  serviceId?: string;
  tierSlug?: string;
  targetLabel?: string;
  targetPlaceholder?: string;
  isInstagramProfile?: boolean;
  initialTarget?: string;
}

export default function OrderForm({
  planSlug,
  niche,
  serviceId,
  tierSlug,
  targetLabel = "Instagram username",
  targetPlaceholder = "yourprofile",
  isInstagramProfile = true,
  initialTarget,
}: OrderFormProps) {
  const [target, setTarget] = useState(initialTarget ? cleanUsername(initialTarget) : "");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup() {
    if (!isInstagramProfile) return;
    const clean = target.trim().replace(/^@+/, "");
    setProfile(null);
    if (!clean) return;
    setChecking(true);
    try {
      // reaproveita a consulta feita na página de planos (cada consulta na Apify é paga)
      const result = await lookupProfile(cleanUsername(clean));
      if (result) setProfile(result as Profile);
    } finally {
      setChecking(false);
    }
  }

  // @ vindo da página de planos: mostra o perfil sem a pessoa precisar clicar em "Check"
  useEffect(() => {
    if (initialTarget && isInstagramProfile) void lookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload =
        serviceId && tierSlug
          ? { serviceId, tierSlug, target, email }
          : { instagramUsername: target, email, planSlug, niche };

      const response = await fetch("/api/preorders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string; redirectUrl?: string; checkoutReady?: boolean };
      if (!response.ok || !data.redirectUrl) throw new Error(data.error || "Something went wrong.");
      if (!data.checkoutReady) throw new Error("Checkout is not available yet. Please try again later.");
      // as ofertas pós-compra (ex.: /up3) usam o @ para personalizar a página
      if (isInstagramProfile) {
        try {
          localStorage.setItem("buyer_username", target.trim().replace(/^@+/, "").toLowerCase());
        } catch {}
      }
      window.location.href = data.redirectUrl;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="order-target" className="mb-1.5 block text-sm font-bold text-white">
          {targetLabel}
        </label>
        <div className="relative flex items-center">
          {isInstagramProfile && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 text-sm font-semibold text-white/45"
            >
              @
            </span>
          )}
          <input
            id="order-target"
            className={`field-input ${isInstagramProfile ? "!pl-8 !pr-20" : ""}`}
            required
            value={target}
            placeholder={targetPlaceholder.replace(/^@/, "")}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setTarget(e.target.value);
              if (profile) setProfile(null);
            }}
            onBlur={lookup}
          />
          {isInstagramProfile && (
            <button
              type="button"
              onClick={lookup}
              disabled={checking || !target.trim()}
              className="absolute right-2 cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-bold text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {checking ? "Checking..." : "Check"}
            </button>
          )}
        </div>
        <p className="mt-1.5 text-xs text-white/50">
          Your profile or post must be public. We never ask for your password.
        </p>
      </div>

      {isInstagramProfile && checking && (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-20 animate-pulse rounded bg-white/10" />
          </div>
          <span className="text-xs text-white/50">Looking up profile…</span>
        </div>
      )}

      {isInstagramProfile && !checking && profile?.available && profile.found && !profile.isPrivate && (
        <div className="animate-fade-up flex items-center gap-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-3.5">
          <div className="h-14 w-14 shrink-0 rounded-full bg-gradient-to-tr from-[#f97316] via-[#ec4899] to-[#a855f7] p-[2px]">
            {profile.photo ? (
              <img src={profile.photo} alt="" className="h-full w-full rounded-full border-2 border-[#120e1c] object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[#120e1c] bg-[#2a2236] text-lg font-bold text-white">
                {(profile.fullName || profile.username || "?").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 truncate text-sm font-bold text-white">
              <span className="truncate">{profile.fullName || `@${profile.username}`}</span>
              {profile.verified && (
                <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-sky-400" fill="currentColor" aria-label="Verified">
                  <path d="M10 1.5l2.2 1.6 2.7-.1.9 2.6 2.2 1.6-.8 2.6.8 2.6-2.2 1.6-.9 2.6-2.7-.1L10 18.5l-2.2-1.6-2.7.1-.9-2.6-2.2-1.6.8-2.6-.8-2.6 2.2-1.6.9-2.6 2.7.1z" />
                  <path d="M6.5 10.2l2.3 2.3 4.7-4.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </p>
            <p className="truncate text-xs text-white/55">@{profile.username}</p>
            {profile.followers != null && (
              <p className="tabular mt-0.5 text-xs text-white/80">
                <span className="font-bold text-white">{profile.followers.toLocaleString("en-US")}</span> followers
              </p>
            )}
          </div>
          <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">✓ Found</span>
        </div>
      )}

      {isInstagramProfile && !checking && profile?.available && (!profile.found || profile.isPrivate) && (
        <div
          className={`animate-fade-up flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
            profile.found && !profile.isPrivate
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
          }`}
        >
          <span aria-hidden="true" className="mt-0.5 shrink-0">
            {profile.found && !profile.isPrivate ? "✓" : "⚠"}
          </span>
          <span className="leading-snug">
            {!profile.found ? (
              "We could not find this profile. Double-check the spelling before continuing."
            ) : profile.isPrivate ? (
              "This profile is currently private. Switch it to public before completing your order."
            ) : (
              <>
                <span className="font-semibold">{profile.fullName || `@${target.replace(/^@+/, "")}`}</span>
                {profile.followers != null && (
                  <span className="tabular"> · {profile.followers.toLocaleString("en-US")} current followers</span>
                )}
              </>
            )}
          </span>
        </div>
      )}

      <div>
        <label htmlFor="order-email" className="mb-1.5 block text-sm font-bold text-white">
          Email address
        </label>
        <input
          id="order-email"
          className="field-input"
          type="email"
          required
          value={email}
          placeholder="you@email.com"
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <p className="mt-1.5 text-xs leading-relaxed text-white/50">
          Use this same email on the payment checkout page so we can match and confirm your order. By continuing, you agree to receive emails about this order.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-300"
        >
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}

      <button type="submit" disabled={busy} className="btn-accent btn-sheen w-full">
        {busy ? "Redirecting to checkout..." : "Continue to checkout →"}
      </button>
    </form>
  );
}
