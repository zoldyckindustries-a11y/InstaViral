import { redirect } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import OrderForm from "@/components/OrderForm";
import { getPlan, isNiche } from "@/lib/plans";

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; niche?: string }>;
}) {
  const params = await searchParams;
  const plan = getPlan(params.plan ?? "");
  if (!plan) redirect("/#plans");
  const niche = isNiche(params.niche) ? params.niche : "aleatorio";
  const otherNiche = niche === "nichado" ? "aleatorio" : "nichado";
  const perThousand = plan.price / (plan.followers / 1000);

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#161513]">
      <header className="border-b border-[#e6e3dc] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <a
            href="/#plans"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5c5852] transition-colors hover:text-[#161513]"
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
              <path
                d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Change package
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-wider text-[#e11d48] uppercase">
            Step 1 of 2 · Profile details
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#161513] sm:text-3xl">
            Complete your order details
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
          {/* Summary sidebar (appears first on mobile so user confirms what they selected) */}
          <aside className="surface-card p-5 sm:p-6 md:order-2 md:col-span-5">
            <div className="flex items-center gap-3.5 border-b border-[#f1efea] pb-4">
              <img
                src="/images/verification-studio.jpg"
                alt="Password-free order verification emblem"
                className="h-14 w-14 shrink-0 rounded-xl border border-[#e6e3dc] object-cover"
                loading="eager"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">
                  Selected package
                </p>
                <p className="tabular mt-0.5 text-xl font-extrabold text-[#161513]">
                  {plan.followers.toLocaleString("en-US")} followers
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#e6e3dc] bg-[#f8f7f4] px-2.5 py-1 text-xs font-semibold text-[#5c5852]">
                {niche === "nichado" ? "Niche" : "Mixed"}
              </span>
            </div>

            <div className="space-y-3 border-b border-[#f1efea] py-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5c5852]">Audience mode</span>
                <a
                  href={`/order?plan=${plan.slug}&niche=${otherNiche}`}
                  className="text-xs font-semibold text-[#e11d48] underline underline-offset-2 hover:text-[#be123c]"
                >
                  Switch to {otherNiche === "nichado" ? "Niche" : "Mixed"}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5c5852]">Rate</span>
                <span className="tabular font-medium text-[#161513]">
                  ${perThousand.toFixed(2)} / 1k
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-4">
              <span className="text-sm font-semibold text-[#5c5852]">Total due</span>
              <span className="tabular text-2xl font-extrabold text-[#161513]">
                ${plan.price.toFixed(2)} <span className="text-xs font-semibold text-[#8a847c]">USD</span>
              </span>
            </div>

            <ul className="mt-5 space-y-2 border-t border-[#f1efea] pt-4 text-xs text-[#5c5852]">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                No Instagram password required
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                Order confirmation sent by email
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                Keep profile public during delivery
              </li>
            </ul>
          </aside>

          {/* Main form */}
          <section className="surface-card p-5 sm:p-7 md:order-1 md:col-span-7">
            <OrderForm planSlug={plan.slug} niche={niche} />
          </section>
        </div>
      </main>
    </div>
  );
}
