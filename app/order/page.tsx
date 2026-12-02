import { redirect } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { PaymentBadges, PlatformBadgeIcon, TrustStars } from "@/components/PlatformIcons";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getServiceById, getServiceTier, type PlatformId } from "@/lib/catalog";
import { getPlan, isNiche } from "@/lib/plans";

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; niche?: string; service?: string; tier?: string; u?: string }>;
}) {
  const params = await searchParams;

  const catalogMatch =
    params.service && params.tier ? getServiceTier(params.service, params.tier) : null;
  const followerPlan = !catalogMatch ? getPlan(params.plan ?? "") : null;

  if (!catalogMatch && !followerPlan) redirect("/plans");

  const isFollowers = Boolean(followerPlan);
  const niche = isNiche(params.niche) ? params.niche : "aleatorio";
  const otherNiche = niche === "nichado" ? "aleatorio" : "nichado";
  const uParam = params.u ? `&u=${encodeURIComponent(params.u)}` : "";

  const igFollowersDef = getServiceById("instagram-followers")!;
  const serviceDef = catalogMatch ? catalogMatch.service : igFollowersDef;

  const quantity = catalogMatch ? catalogMatch.tier.quantity : followerPlan!.followers;
  const price = catalogMatch ? catalogMatch.tier.price : followerPlan!.price;
  const platform: PlatformId = serviceDef.platform;
  const badgeText = catalogMatch
    ? serviceDef.shortName
    : niche === "nichado"
      ? "Niche-Targeted"
      : "Real Followers";
  const perUnitLabel =
    quantity >= 1000
      ? `$${(price / (quantity / 1000)).toFixed(2)} / 1k`
      : `$${(price / quantity).toFixed(2)} / unit`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050d] text-[#f8f7fc]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-fuchsia-700/15 blur-[130px]" />
        <div className="absolute top-32 -right-24 h-[420px] w-[420px] rounded-full bg-purple-700/15 blur-[130px]" />
      </div>

      <SiteHeader />

      <section className="relative z-10 border-b border-white/10 py-8 sm:py-10">
        <div className="animate-fade-up mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-bold text-white/90">
              <PlatformBadgeIcon platform={platform} className="h-4 w-4" />
              <span>Step 1 of 2 · Secure Checkout</span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {serviceDef.title}
            </h1>
          </div>

          <a
            href={`/plans?niche=${niche}${uParam}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
          >
            ← Change package
          </a>
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
          <aside
            style={{ animationDelay: "120ms" }}
            className="animate-pop-in rounded-3xl border border-white/12 bg-[#120e1c] p-5 shadow-2xl sm:p-6 md:order-2 md:col-span-5"
          >
            <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
              <img
                src="/images/verification-studio.jpg"
                alt="Password-free order verification"
                className="h-14 w-14 shrink-0 rounded-2xl border border-white/15 object-cover"
                loading="eager"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold tracking-wider text-white/45 uppercase">
                  Selected package
                </p>
                <p className="tabular mt-0.5 text-xl font-extrabold text-white">
                  {quantity.toLocaleString("en-US")} {serviceDef.unitLabel}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-pink-500/30 bg-pink-500/15 px-2.5 py-1 text-[11px] font-bold text-pink-300">
                {badgeText}
              </span>
            </div>

            <div className="space-y-3 border-b border-white/10 py-4 text-sm">
              {isFollowers ? (
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Audience mode</span>
                  <a
                    href={`/order?plan=${followerPlan!.slug}&niche=${otherNiche}${uParam}`}
                    className="text-xs font-bold text-pink-400 underline underline-offset-2 hover:text-pink-300"
                  >
                    Switch to {otherNiche === "nichado" ? "Niche-Targeted" : "Real Followers"}
                  </a>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Platform</span>
                  <span className="font-bold capitalize text-white">{platform}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-white/60">Rate</span>
                <span className="tabular font-semibold text-white">{perUnitLabel}</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-4">
              <span className="text-sm font-bold text-white/60">Total due</span>
              <span className="tabular text-3xl font-extrabold text-white">
                ${price.toFixed(2)} <span className="text-xs font-semibold text-white/45">USD</span>
              </span>
            </div>

            <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-white/65">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                No account password required
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                Instant order confirmation by email
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                Keep your profile public during delivery
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
              <TrustStars />
              <PaymentBadges />
            </div>
          </aside>

          <section
            style={{ animationDelay: "60ms" }}
            className="animate-fade-up overflow-hidden rounded-3xl border border-white/12 bg-[#120e1c] shadow-2xl md:order-1 md:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <PlatformBadgeIcon platform={platform} className="h-5 w-5" />
                <span className="text-sm font-bold text-white">Enter Your Target Details</span>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                No password
              </span>
            </div>

            <div className="p-6 sm:p-8">
              {isFollowers ? (
                <OrderForm planSlug={followerPlan!.slug} niche={niche} initialTarget={params.u} isInstagramProfile />
              ) : (
                <OrderForm
                  serviceId={catalogMatch!.service.id}
                  tierSlug={catalogMatch!.tier.slug}
                  targetLabel={catalogMatch!.service.targetLabel}
                  targetPlaceholder={catalogMatch!.service.targetPlaceholder}
                  isInstagramProfile={false}
                />
              )}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
