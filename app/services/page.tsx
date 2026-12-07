import type { Metadata } from "next";
import BrandLogo from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";

// Página de vendas institucional (cadastrada como url_sell dos produtos na PerfectPay).
export const metadata: Metadata = {
  title: `${BRAND.name} — Instagram Growth & Promotion Services`,
  description: "Profile growth, post engagement, Reels reach and account protection for public Instagram profiles. No password required.",
};

const SERVICES = [
  {
    icon: "📈",
    name: "Profile Growth",
    text: "Grow the audience of your public profile with packages from 2,000 to 400,000. Delivery is gradual, so growth looks natural.",
    price: "from $14.90",
  },
  {
    icon: "🎯",
    name: "Niche Growth",
    text: "The same growth packages, targeted to audiences that match your profile's niche.",
    price: "from $14.90",
  },
  {
    icon: "♥",
    name: "Post Engagement",
    text: "Boost engagement on a post of your choice to help it reach more people on Explore.",
    price: "from $27.90",
  },
  {
    icon: "▶",
    name: "Reels Reach",
    text: "Increase the view count of your Reels and videos so they reach a wider audience.",
    price: "from $27.90",
  },
  {
    icon: "🛡️",
    name: "Shield",
    text: "Covers drops after delivery: if numbers drop, we top them back up for free.",
    price: "$9.90",
  },
  {
    icon: "🔒",
    name: "Account Protection",
    text: "Paced, gradual delivery settings for your order to keep your growth looking natural.",
    price: "$12.90",
  },
];

const STEPS = [
  ["Enter your public username", "We only need your @. We never ask for your password or access to your account."],
  ["Choose a package", "Pick the service and size that fits your goal. One-time payment, no subscription."],
  ["Delivery starts within 24h", "You receive an email confirmation and delivery begins on your public profile."],
];

const FAQ = [
  ["Do you need my password?", "No. Our services only need your public username. Never share your password with anyone."],
  ["Is it a subscription?", "No. Every package is a one-time payment. There are no recurring charges."],
  ["How long does delivery take?", "Delivery starts within 24 hours of payment confirmation and is paced gradually. Larger packages take longer to complete."],
  ["What if something goes wrong?", "Every order is covered by our 30-day guarantee. Contact support and we will re-deliver or refund your order."],
  ["Does my profile need to be public?", "Yes. Your profile must stay public until delivery is complete."],
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#07050d] text-[#f8f7fc]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <BrandLogo href="/services" />
          <nav className="hidden gap-6 text-sm font-semibold text-white/70 sm:flex">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <a href="#policies" className="hover:text-white">Policies</a>
          </nav>
        </div>
      </header>

      <section className="px-4 py-16 text-center sm:px-6 sm:py-24">
        <p className="text-xs font-bold tracking-widest text-pink-400 uppercase">Instagram growth &amp; promotion</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          Grow your{" "}
          <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">Instagram presence</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/65">
          Promotion services for public Instagram profiles: audience growth, post engagement and Reels reach. Only your username is
          needed, no password and no access to your account.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="/plans" className="btn-accent">See packages →</a>
          <a href="#how" className="btn-secondary">How it works</a>
        </div>
        <p className="mt-5 text-xs text-white/45">One-time payment · 30-day guarantee · Delivery starts within 24h</p>
      </section>

      <section id="services" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold">Our services</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.name} className="rounded-2xl border border-white/10 bg-[#120e1c] p-6">
              <p className="text-2xl" aria-hidden="true">{s.icon}</p>
              <h3 className="mt-3 text-lg font-extrabold">{s.name}</h3>
              <p className="mt-1.5 text-sm text-white/65">{s.text}</p>
              <p className="mt-4 text-sm font-bold text-pink-300">{s.price}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="border-y border-white/10 bg-white/[0.02] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-extrabold">How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-[#120e1c] p-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-sm font-extrabold">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-extrabold">{title}</h3>
                <p className="mt-1 text-sm text-white/65">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-extrabold">Frequently asked questions</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-xl border border-white/10 bg-[#120e1c] px-5 py-4">
              <summary className="cursor-pointer font-bold">{q}</summary>
              <p className="mt-2 text-sm text-white/65">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="policies" className="border-t border-white/10 bg-white/[0.02] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 text-sm text-white/65 md:grid-cols-3">
          <div>
            <h3 className="mb-2 font-extrabold text-white">Terms of service</h3>
            <p>
              {BRAND.name} provides promotion services for public Instagram profiles. Orders are placed with a public username only. The
              customer must keep the profile public until delivery is complete. Delivery times are estimates and start within 24 hours
              of payment confirmation.
            </p>
          </div>
          <div id="refund">
            <h3 className="mb-2 font-extrabold text-white">Refund policy</h3>
            <p>
              All orders are covered by a 30-day guarantee. If your order is not delivered or something goes wrong, contact us within 30
              days of purchase and we will re-deliver or issue a full refund.
            </p>
          </div>
          <div id="privacy">
            <h3 className="mb-2 font-extrabold text-white">Privacy</h3>
            <p>
              We collect only your email and public Instagram username to process and deliver your order. We never ask for passwords,
              never sell your data, and you can unsubscribe from emails at any time.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-4 py-10 text-center text-xs text-white/45 sm:px-6">
        <p>
          Support: <a href={`mailto:${BRAND.replyTo}`} className="text-white/75 hover:text-white">{BRAND.replyTo}</a>
        </p>
        <p className="mt-2">
          {BRAND.name} is an independent service and is not affiliated with, endorsed by or sponsored by Instagram or Meta Platforms, Inc.
        </p>
        <p className="mt-2">© {new Date().getFullYear()} {BRAND.name}</p>
      </footer>
    </div>
  );
}
