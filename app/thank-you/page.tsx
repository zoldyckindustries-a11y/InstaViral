import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { BRAND } from "@/lib/brand";

export default function ThankYou() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute -top-28 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[140px]" />
      </div>

      <SiteHeader />

      <section className="relative z-10 border-b border-white/10 py-10 sm:py-14">
        <div className="animate-fade-up mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="animate-pop-in inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300">
            ✓ Order received
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Thank you for{" "}
            <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">
              your order!
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            Once your payment is approved, a confirmation email will land in your inbox automatically.
          </p>
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
        <div
          style={{ animationDelay: "100ms" }}
          className="animate-pop-in space-y-4 rounded-3xl border border-white/12 bg-[#120e1c] p-6 shadow-2xl sm:p-8"
        >
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-extrabold tracking-wider text-pink-400 uppercase">01 · Email receipt</p>
            <p className="mt-1 text-sm font-bold text-white">Check your inbox for confirmation</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              We send your confirmation and Order ID as soon as payment clears.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-extrabold tracking-wider text-pink-400 uppercase">02 · Profile visibility</p>
            <p className="mt-1 text-sm font-bold text-white">Keep your profile set to public</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Leave your account public until delivery finishes so followers can arrive smoothly.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-extrabold tracking-wider text-pink-400 uppercase">03 · Need support?</p>
            <p className="mt-1 text-sm font-bold text-white">Reply directly to any order email</p>
            <p className="mt-1 text-xs leading-relaxed text-white/60">
              Or write to{" "}
              <a href={`mailto:${BRAND.replyTo}`} className="font-semibold text-white underline">
                {BRAND.replyTo}
              </a>{" "}
              with your Order ID handy.
            </p>
          </div>

          <div className="pt-2">
            <a href="/" className="btn-accent btn-sheen w-full">
              Back to {BRAND.name} →
            </a>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
