"use client";

import { useState } from "react";

interface Profile {
  available: boolean;
  found?: boolean;
  fullName?: string;
  isPrivate?: boolean;
  followers?: number | null;
}

export default function OrderForm({ planSlug, niche }: { planSlug: string; niche: string }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup() {
    const clean = username.trim().replace(/^@+/, "");
    setProfile(null);
    if (!clean) return;
    setChecking(true);
    try {
      const response = await fetch(`/api/profile?username=${encodeURIComponent(clean)}`).catch(() => null);
      if (response?.ok) setProfile(await response.json());
    } finally {
      setChecking(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/preorders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instagramUsername: username, email, planSlug, niche }),
      });
      const data = (await response.json()) as { error?: string; redirectUrl?: string; checkoutReady?: boolean };
      if (!response.ok || !data.redirectUrl) throw new Error(data.error || "Something went wrong.");
      if (!data.checkoutReady) throw new Error("Checkout is not available yet. Please try again later.");
      window.location.href = data.redirectUrl;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="ig-username" className="mb-1.5 block text-sm font-semibold text-[#161513]">
          Instagram username
        </label>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-sm font-semibold text-[#8a847c]"
          >
            @
          </span>
          <input
            id="ig-username"
            className="field-input !pl-8 !pr-20"
            required
            value={username}
            placeholder="yourprofile"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setUsername(e.target.value);
              if (profile) setProfile(null);
            }}
            onBlur={lookup}
          />
          <button
            type="button"
            onClick={lookup}
            disabled={checking || !username.trim()}
            className="absolute right-2 cursor-pointer rounded-lg border border-[#e6e3dc] bg-[#f8f7f4] px-2.5 py-1 text-xs font-semibold text-[#5c5852] transition-colors hover:bg-[#f1efea] hover:text-[#161513] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {checking ? "Checking..." : "Check"}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-[#8a847c]">
          Your profile must be public. We never ask for your password.
        </p>
      </div>

      {profile?.available && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
            profile.found && !profile.isPrivate
              ? "border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]"
              : "border-[#fde68a] bg-[#fffbeb] text-[#92400e]"
          }`}
        >
          <span aria-hidden="true" className="mt-0.5 shrink-0">
            {profile.found && !profile.isPrivate ? (
              <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4 text-[#059669]">
                <path
                  d="M13.333 4L6 11.333L2.667 8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4 text-[#d97706]">
                <path
                  d="M8 5.333V8.667M8 11.333H8.007M2.86 13.333H13.14C14.167 13.333 14.807 12.22 14.293 11.333L9.153 2.467C8.64 1.58 7.36 1.58 6.847 2.467L1.707 11.333C1.193 12.22 1.833 13.333 2.86 13.333Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
          <span className="leading-snug">
            {!profile.found ? (
              "We could not find this profile. Double-check the spelling before continuing."
            ) : profile.isPrivate ? (
              "This profile is currently private. Switch it to public before completing your order."
            ) : (
              <>
                <span className="font-semibold">{profile.fullName || `@${username.replace(/^@+/, "")}`}</span>
                {profile.followers != null && (
                  <span className="tabular"> · {profile.followers.toLocaleString("en-US")} current followers</span>
                )}
              </>
            )}
          </span>
        </div>
      )}

      <div>
        <label htmlFor="order-email" className="mb-1.5 block text-sm font-semibold text-[#161513]">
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
        <p className="mt-1.5 text-xs leading-relaxed text-[#8a847c]">
          Use this same email on the payment checkout page so we can match and confirm your order. By continuing, you agree to receive emails about this order.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3 text-sm text-[#b91c1c]"
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0">
            <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
            <path d="M8 5V8.5M8 11H8.007" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <button className="btn-accent w-full" disabled={busy}>
        {busy ? (
          <>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 animate-spin">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Redirecting to checkout...
          </>
        ) : (
          <>
            Continue to checkout
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
              <path
                d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}
      </button>
    </form>
  );
}
