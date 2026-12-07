"use client";

import { useEffect, useRef, useState } from "react";
import { formatCount, type IgProfile } from "@/lib/ig-profile";
import type { Niche, Plan } from "@/lib/plans";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BoltIcon,
  CheckIcon,
  LockIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./Icons";
import { PaymentBadges } from "./PlatformIcons";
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
  // Base proportion for the muted "now" segment; the rest (to 100%) is the bright growth boost
  const basePct = now != null && after ? Math.min(82, Math.max(10, Math.round((now / after) * 100))) : 25;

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        onSubmit={submit}
        className="glass-panel-featured animate-pop-in relative max-h-[92dvh] w-full max-w-[420px] overflow-y-auto overscroll-contain rounded-t-3xl px-5 pt-3.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-white shadow-2xl sm:rounded-3xl sm:px-6 sm:pt-6 sm:pb-5"
      >
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3.5 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-lg text-white/65 transition hover:border-white/25 hover:text-white"
        >
          ×
        </button>

        {/* Perfil */}
        <div className="flex items-center justify-center gap-3.5 pr-6">
          {profile ? (
            <ProfileAvatar profile={profile} size="h-14 w-14" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-600/40 to-pink-500/40 text-base font-extrabold text-white">
              {username.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate text-base font-extrabold text-white">
              {profile?.fullName || `@${username}`}
              {profile?.verified && <BadgeCheckIcon className="h-4 w-4 shrink-0 text-sky-400" />}
            </p>
            <p className="truncate text-xs font-medium text-white/55">
              @{username}
              {now != null && <> · {formatCount(now)} followers</>}
            </p>
          </div>
        </div>

        {/* Pacote */}
        <div className="mt-4 rounded-2xl border border-pink-500/30 bg-gradient-to-r from-[#24123b] via-[#2c1238] to-[#34152a] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <SparklesIcon className="h-4 w-4 text-pink-400" />
              <span className="bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#fb923c] bg-clip-text text-transparent">
                +{plan.followers.toLocaleString("en-US")} followers
              </span>
            </p>
            <p className="tabular text-2xl font-extrabold text-white">${plan.price.toFixed(2)}</p>
          </div>
          <p className="mt-1 text-xs font-medium text-white/70">
            {after != null ? (
              <>
                Projected total: <strong className="text-white">{formatCount(after)} followers</strong> ·{" "}
                {niche === "nichado" ? "Niche-targeted" : "Real followers"}
              </>
            ) : niche === "nichado" ? (
              "Niche-targeted real followers · One-time USD"
            ) : (
              "Real active followers · One-time USD"
            )}
          </p>

          {/* Barra Now -> After intuitiva (base + boost até 100%) */}
          {now != null && after != null && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wide uppercase">
                <span className="text-white/50">Now: {formatCount(now)}</span>
                <span className="text-pink-300">After: {formatCount(after)}</span>
              </div>
              <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-white/25" style={{ width: `${basePct}%` }} />
                <div
                  className="h-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316]"
                  style={{ width: `${100 - basePct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Garantias */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2">
          {[
            { icon: BoltIcon, title: "24h Start", sub: "Fast delivery", color: "text-amber-300" },
            { icon: LockIcon, title: "No Password", sub: "100% safe", color: "text-purple-300" },
            { icon: ShieldCheckIcon, title: "30-Day", sub: "Guarantee", color: "text-emerald-300" },
          ].map(({ icon: Icon, title, sub, color }) => (
            <div
              key={title}
              className="flex flex-col items-center rounded-xl border border-white/10 bg-white/[0.03] px-1.5 py-2.5 text-center sm:px-2"
            >
              <Icon className={`h-4 w-4 ${color}`} />
              <p className="mt-1 text-[10.5px] font-bold text-white sm:text-[11px]">{title}</p>
              <p className="text-[9px] text-white/50 sm:text-[9.5px]">{sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-3.5 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-3.5 py-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[10px] font-extrabold tracking-wider text-emerald-300 uppercase">One-time payment</p>
            <p className="text-xs font-medium text-white/85">Pay once. No subscription. No recurring charges.</p>
          </div>
        </div>

        {/* Email */}
        <label htmlFor="checkout-email" className="mt-4 block text-xs font-bold tracking-wide text-white/90 uppercase">
          Order confirmation email <span className="text-pink-400">*</span>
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
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 px-4 py-3.5 text-base text-white outline-none transition placeholder:text-white/30 focus:border-pink-500/70 focus:ring-2 focus:ring-pink-500/20"
        />
        <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
          Use this same email at checkout so your order links automatically. Zero spam.
        </p>

        <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11px] text-white/55">
          <input
            type="checkbox"
            required
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-0.5 accent-[#ec4899]"
          />
          By proceeding you agree to receive delivery updates about your order.
        </label>

        {error && (
          <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !agree}
          className="btn-gradient-cta btn-sheen mt-4 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:text-base"
        >
          {busy ? "Opening secure checkout…" : "Continue to secure checkout"}
          {!busy && <ArrowRightIcon className="h-4 w-4" />}
        </button>

        <div className="mt-3.5 flex flex-col items-center gap-2">
          <PaymentBadges />
          <button
            type="button"
            onClick={onChangeProfile}
            disabled={busy}
            className="cursor-pointer text-xs font-medium text-white/50 underline-offset-2 transition hover:text-white hover:underline disabled:opacity-40"
          >
            Wrong account? Change @{username}
          </button>
        </div>
      </form>
    </div>
  );
}
