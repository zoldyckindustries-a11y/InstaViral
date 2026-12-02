import type { Metadata } from "next";
import BoostOfferShowcase, {
  type BoostCardData,
  type BoostOfferConfig,
} from "@/components/BoostOfferShowcase";
import { getOffer, isPlaceholder } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Instagram Likes Boost — Special Offer",
  robots: { index: false },
};

const CONFIG: BoostOfferConfig = {
  variant: "likes",
  step1Title: "YOU BOUGHT FOLLOWERS",
  step2Title: "SHOW YOUR CONTENT IS APPRECIATED",
  eyebrow: "♥ INSTAGRAM LIKES BOOST",
  headlinePrefix: "Make Your Post",
  headlineHighlight: "Go Viral",
  headlineSuffix: "with Real Likes",
  subheadline:
    "High-engagement posts get pushed to Explore. One burst of real likes can multiply your organic reach overnight.",
  unitLabel: "Likes",
  bullets: [
    "100% real accounts",
    "Instant delivery",
    "No password required",
    "100% safe & secure",
  ],
  skipLabel: "No thanks, I don't want more reach →",
  footerItems: ["🔒 Secure checkout", "⚡ Starts within 24h", "🛡️ Real accounts only"],
};

const TIER_META = [
  { slug: "up5-6k", tierLabel: "KNOWN" },
  { slug: "up5-10k", tierLabel: "SMALL INFLUENCER", popular: true },
  { slug: "up5-40k", tierLabel: "LOCAL CELEBRITY" },
  { slug: "up5-100k", tierLabel: "DIGITAL INFLUENCER" },
];

export default function Up5Page() {
  const cards: BoostCardData[] = TIER_META.map((meta) => {
    const offer = getOffer(meta.slug)!;
    return {
      slug: offer.slug,
      tierLabel: meta.tierLabel,
      quantity: offer.followers,
      price: offer.price,
      popular: meta.popular,
      checkoutLink: offer.checkout.link,
      isPlaceholder: isPlaceholder(offer.checkout.link),
    };
  });

  const skipHref = getOffer("up5-6k")?.next ?? "/up6";

  return <BoostOfferShowcase config={CONFIG} cards={cards} skipHref={skipHref} />;
}
