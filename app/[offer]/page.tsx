import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InstagramIcon, PaymentBadges, TrustStars } from "@/components/PlatformIcons";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getPageOffers, getPlan, isPlaceholder, type Offer } from "@/lib/plans";

export const metadata: Metadata = { robots: { index: false } };

const fmt = (n: number) => n.toLocaleString("en-US");
const short = (n: number) => (n >= 1000 ? `${n / 1000}k` : String(n));

// Ofertas pós-compra: /up1, /down1 (Shield), /up2, /up4, /upsell01 (add-on de seguidores), /upsell02 (4 pacotes).
// /up3, /up5 e /up6 têm páginas próprias.
export default async function OfferPage({ params }: { params: Promise<{ offer: string }> }) {
  const page = (await params).offer;
  const offers = getPageOffers(page).filter((o) => o.product === "followers" || o.product === "shield");
  if (!offers.length) notFound();
  const first = offers[0];
  const shield = first.product === "shield";
  const multi = offers.length > 1;

  const eyebrow = shield ? "Optional protection for your order" : "Special One-Time Order Add-On";
  const title = shield ? (
    <>
      Activate <Gradient>Shield</Gradient> on your order
    </>
  ) : multi ? (
    <>
      Grow bigger with a <Gradient>discounted package</Gradient>
    </>
  ) : (
    <>
      Add {fmt(first.followers)} extra followers to <Gradient>your order</Gradient>
    </>
  );
  const subtitle = shield
    ? "Shield covers drops on the followers you just bought: if any of them drop, we top them back up for free."
    : "An optional boost for the same Instagram profile.";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute -top-28 left-1/2 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-fuchsia-700/18 blur-[140px]" />
      </div>

      <SiteHeader />

      <section className="relative z-10 border-b border-white/10 py-10 sm:py-14">
        <div className="animate-fade-up mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/15 px-3.5 py-1 text-xs font-bold text-pink-300">
            <InstagramIcon className="h-4 w-4" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{title}</h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-white/60 sm:text-base">
            {subtitle} Use the <strong className="font-bold text-white">same email address</strong> at checkout so we link it to
            your order automatically.
          </p>
        </div>
      </section>

      <main className={`relative z-10 mx-auto px-4 py-10 sm:px-6 sm:py-14 ${multi ? "max-w-5xl" : "max-w-xl"}`}>
        {multi ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((o, i) => (
              <PackageCard key={o.slug} offer={o} highlight={i === 1} />
            ))}
          </div>
        ) : (
          <SingleCard offer={first} shield={shield} />
        )}

        <div className={`mx-auto mt-6 space-y-4 ${multi ? "max-w-md" : ""}`}>
          <a href={first.next} className="btn-secondary w-full">
            No thanks, skip this offer →
          </a>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <TrustStars />
            <PaymentBadges />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function Gradient({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#f97316] bg-clip-text text-transparent">{children}</span>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 grid grid-cols-1 gap-2.5 text-xs text-white/70 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function CheckoutButton({ offer, label }: { offer: Offer; label: string }) {
  if (isPlaceholder(offer.checkout.link))
    return (
      <button type="button" disabled className="btn-accent w-full">
        Checkout not available yet
      </button>
    );
  return (
    <a href={offer.checkout.link} className="btn-accent btn-sheen w-full">
      {label}
    </a>
  );
}

function SingleCard({ offer, shield }: { offer: Offer; shield: boolean }) {
  const perThousand = offer.followers ? offer.price / (offer.followers / 1000) : 0;
  return (
    <div className="animate-pop-in overflow-hidden rounded-3xl border border-fuchsia-500/30 bg-[#120e1c] p-6 shadow-2xl sm:p-8">
      <div className="flex items-baseline justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-white/45 uppercase">{shield ? "Add-on" : "Add-on package"}</p>
          <p className="tabular mt-0.5 text-lg font-extrabold text-white">
            {shield ? "🛡️ Shield" : `+${fmt(offer.followers)} followers`}
          </p>
          {!shield && <p className="tabular text-xs text-white/55">${perThousand.toFixed(2)} per 1,000 followers</p>}
        </div>
        <p className="tabular text-3xl font-extrabold text-white">
          ${offer.price.toFixed(2)} <span className="text-xs font-semibold text-white/45">USD</span>
        </p>
      </div>

      <Bullets
        items={
          shield
            ? ["Free top-up if followers drop", "Covers the order you just placed", "No password required", "One-time payment"]
            : ["Delivered to the same profile", "Backed by refill guarantee", "No password required", "Email confirmation included"]
        }
      />

      <div className="mt-7">
        <CheckoutButton offer={offer} label={shield ? "Yes, activate Shield →" : `Yes, add ${fmt(offer.followers)} followers →`} />
      </div>
    </div>
  );
}

function PackageCard({ offer, highlight }: { offer: Offer; highlight: boolean }) {
  // preço normal do mesmo pacote no site, para mostrar o desconto real
  const regular = getPlan(short(offer.followers))?.price;
  const saving = regular && regular > offer.price ? Math.round((1 - offer.price / regular) * 100) : 0;
  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-5 ${
        highlight ? "border-pink-500/50 bg-gradient-to-b from-[#23122a] to-[#120e1c]" : "border-white/10 bg-[#120e1c]"
      }`}
    >
      {saving > 0 && (
        <span className="absolute -top-2.5 right-4 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
          SAVE {saving}%
        </span>
      )}
      <p className="tabular text-2xl font-extrabold">+{fmt(offer.followers)}</p>
      <p className="text-xs text-white/55">followers</p>
      <div className="mt-4">
        {regular && regular > offer.price && (
          <p className="tabular text-xs text-white/40">
            Regular <span className="line-through">${regular.toFixed(2)}</span>
          </p>
        )}
        <p className="tabular text-2xl font-extrabold">${offer.price.toFixed(2)}</p>
      </div>
      <div className="mt-5 flex-1" />
      <CheckoutButton offer={offer} label={`Add ${short(offer.followers)} →`} />
    </div>
  );
}
