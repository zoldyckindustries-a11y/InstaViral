import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import { getOffer, isPlaceholder } from "@/lib/plans";

export const metadata: Metadata = { robots: { index: false } };

// Ofertas pós-compra: /up1, /down1, /up2, /up3, /up4, /upsell01, /upsell02
export default async function OfferPage({ params }: { params: Promise<{ offer: string }> }) {
  const offer = getOffer((await params).offer);
  if (!offer) notFound();
  const quantity = offer.followers.toLocaleString("en-US");
  const perThousand = offer.price / (offer.followers / 1000);
  const disabled = isPlaceholder(offer.checkout.link);

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#161513]">
      <header className="border-b border-[#e6e3dc] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <span className="rounded-full border border-[#e6e3dc] bg-[#f8f7f4] px-2.5 py-1 text-xs font-semibold text-[#5c5852]">
            Optional add-on
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6 sm:py-14">
        <div className="surface-card overflow-hidden">
          <div className="border-b border-[#e6e3dc] bg-[#f1efea]">
            <img
              src="/images/hero-studio.jpg"
              alt="Instagram growth package preview"
              className="h-44 w-full object-cover"
              loading="eager"
            />
          </div>
          <div className="p-6 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1f2] px-3 py-1 text-xs font-bold text-[#e11d48] ring-1 ring-[#fecdd3]">
              One-time order add-on
            </span>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#161513] sm:text-3xl">
            Add {quantity} extra followers to your order
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5c5852] sm:text-base">
            An optional boost for the same Instagram profile. Use the{" "}
            <strong className="font-semibold text-[#161513]">same email address</strong> at checkout so it links to your order.
          </p>

          <div className="my-6 flex items-baseline justify-between rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] px-5 py-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#8a847c] uppercase">Add-on total</p>
              <p className="tabular mt-0.5 text-xs text-[#5c5852]">
                ${perThousand.toFixed(2)} per 1,000 followers
              </p>
            </div>
            <p className="tabular text-3xl font-extrabold text-[#161513]">
              ${offer.price.toFixed(2)}
            </p>
          </div>

          <div className="space-y-3">
            {disabled ? (
              <button type="button" className="btn-accent w-full" disabled>
                Checkout not available yet
              </button>
            ) : (
              <a className="btn-accent w-full" href={offer.checkout.link}>
                Yes, add {quantity} followers
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                  <path
                    d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            )}

            <a
              href={offer.next}
              className="btn-secondary w-full !border-transparent !bg-transparent !text-[#5c5852] hover:!bg-[#f1efea] hover:!text-[#161513]"
            >
              No thanks, skip this offer
            </a>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}
