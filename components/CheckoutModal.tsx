"use client";

import { useEffect, useRef, useState } from "react";
import { formatCount, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
import ProfileAvatar from "./ProfileAvatar";

type PublicPlan = Pick<Plan, "slug" | "followers" | "price">;

// Pede o email, cria o pré-pedido e manda para o checkout da PerfectPay do plano escolhido.
export default function CheckoutModal({
  plan,
  niche,
  username,
  profile,
  onClose,
  onChangeProfile,
}: {
  plan: PublicPlan;
  niche: Niche;
  username: string;
  profile: IgProfile | null;
  onClose: () => void;
  onChangeProfile: () => void;
}) {
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const now = profile?.followers ?? null;
  const after = now != null ? now + plan.followers : null;
  const fillPct = now != null && after ? Math.max(8, Math.round((now / after) * 100)) : 60;

  useEffect(() => {
    emailRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [busy, onClose]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/preorders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instagramUsername: username, email, planSlug: plan.slug, niche }),
      });
      const data = (await response.json()) as { error?: string; redirectUrl?: string; checkoutReady?: boolean };
      if (!response.ok || !data.redirectUrl) throw new Error(data.error || "Something went wrong.");
      if (!data.checkoutReady) throw new Error("Checkout is not available yet. Please try again later.");
      try {
        localStorage.setItem("buyer_username", username);
      } catch {}
      window.location.href = data.redirectUrl;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Complete your order"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        onSubmit={submit}
        className="animate-pop-in relative max-h-[95vh] w-full max-w-[400px] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1a1230] px-6 pt-6 pb-5 text-white shadow-2xl sm:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-4 cursor-pointer text-xl text-[#a78bfa] hover:text-white"
        >
          ×
        </button>

        {/* Perfil */}
        <div className="flex items-center justify-center gap-3.5">
          {profile ? <ProfileAvatar profile={profile} size="h-16 w-16" /> : <div className="h-16 w-16 rounded-full bg-white/10" />}
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate text-lg font-extrabold">
              {profile?.fullName || `@${username}`}
              {profile?.verified && <span className="text-emerald-400">✓</span>}
            </p>
            <p className="truncate text-sm text-white/60">
              @{username}
              {now != null && <> · {formatCount(now)} followers</>}
            </p>
          </div>
        </div>

        {/* Pacote */}
        <div className="mt-4 rounded-2xl border border-pink-500/30 bg-gradient-to-r from-[#2a1440] to-[#3a1230] px-4 py-3.5">
          <p className="flex items-center gap-2 text-xl font-extrabold">
            <span aria-hidden="true">🚀</span>
            <span className="bg-gradient-to-r from-[#c084fc] to-[#f97316] bg-clip-text text-transparent">
              +{plan.followers.toLocaleString("en-US")} followers
            </span>
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <p className="text-sm text-white/75">
              {after != null ? (
                <>
                  You&apos;ll have <strong className="text-white">{formatCount(after)}</strong>
                </>
              ) : (
                niche === "nichado" ? "Niche-targeted followers" : "Real followers"
              )}
            </p>
            <p className="tabular text-2xl font-extrabold text-[#f97316]">${plan.price.toFixed(2)}</p>
          </div>
        </div>

        {/* Agora x depois */}
        {now != null && after != null && (
          <div className="mx-auto mt-3 w-40 text-center">
            <p className="text-[10px] font-bold tracking-wide text-white/60 uppercase">
              Now: {formatCount(now)} · <span className="text-[#c084fc]">After: {formatCount(after)}</span>
            </p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899]" style={{ width: `${fillPct}%` }} />
            </div>
          </div>
        )}

        {/* Garantias */}
        <div className="mt-4 flex justify-center gap-1.5">
          {[
            ["⚡", "24h", "Delivery"],
            ["🔒", "No password", "needed"],
            ["🛡️", "30-day", "Guarantee"],
          ].map(([icon, title, sub]) => (
            <div key={title} className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-center">
              <p className="text-sm" aria-hidden="true">{icon}</p>
              <p className="text-[11px] font-bold">{title}</p>
              <p className="text-[9px] text-white/50">{sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-3.5 py-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold">✓</span>
          <div>
            <p className="text-[10px] font-extrabold tracking-wider text-emerald-400 uppercase">One-time payment</p>
            <p className="text-xs font-semibold">Pay once. No subscription. No recurring charges.</p>
          </div>
        </div>

        {/* Email */}
        <label htmlFor="checkout-email" className="mt-5 block text-sm font-bold">
          Email address <span className="text-pink-500">*</span>
        </label>
        <input
          ref={emailRef}
          id="checkout-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3.5 text-base outline-none placeholder:text-white/35 focus:border-pink-500/70"
        />
        <p className="mt-1.5 text-[11px] text-white/45">
          Required to deliver your order. Use this same email at checkout. No spam.
        </p>

        <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11px] text-white/55">
          <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-[#a855f7]" />
          By proceeding you agree to receive emails about your order.
        </label>

        <p className="mt-4 text-center text-xs font-semibold text-white/50">💳 Card payment · Instant approval</p>

        {error && <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

        <button
          type="submit"
          disabled={busy || !agree}
          className="mt-4 w-full cursor-pointer rounded-full bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#f97316] py-4 text-base font-extrabold shadow-[0_10px_30px_rgba(236,72,153,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Opening secure checkout…" : "Yes, grow my account →"}
        </button>
        <button
          type="button"
          onClick={onChangeProfile}
          disabled={busy}
          className="mt-2.5 w-full cursor-pointer rounded-full border border-[#7c3aed]/50 py-3 text-sm font-bold transition hover:bg-white/[0.05]"
        >
          ← Change @
        </button>
      </form>
    </div>
  );
}
