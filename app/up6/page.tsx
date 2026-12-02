import type { Metadata } from "next";
import BoostOfferShowcase, {
  type BoostCardData,
  type BoostOfferConfig,
} from "@/components/BoostOfferShowcase";
import { getOffer, isPlaceholder } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Instagram Video Views — Special Offer",
  robots: { index: false },
};

const CONFIG: BoostOfferConfig = {
  variant: "views",
  step1Title: "YOUR ACCOUNT IS PROTECTED",
  step2Title: "SHOW YOUR PROFILE HAS RELEVANCE",
  eyebrow: "🎬 INSTAGRAM VIDEO VIEWS",
  headlinePrefix: "Skyrocket Your",
  headlineHighlight: "Video Views",
  headlineSuffix: "Today",
  subheadline:
    "Instagram Reels with high view counts get pushed to millions automatically. One viral video can change your entire account's trajectory.",
  unitLabel: "Views",
  bullets: [
    "Works with Reels & videos",
    "Instant delivery",
    "No password required",
    "100% safe & secure",
  ],
  skipLabel: "No thanks, I don't need more views →",
  footerItems: ["🔒 Secure checkout", "⚡ Starts within 24h", "🎬 Reels & videos supported"],
};

const TIER_META = [
  { slug: "up6-6k", tierLabel: "COMMERCIAL ACTOR" },
  { slug: "up6-10k", tierLabel: "PROMOTER", popular: true },
  { slug: "up6-40k", tierLabel: "FAMOUS" },
  { slug: "up6-100k", tierLabel: "POPSTAR" },
];

export default function Up6Page() {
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

  const skipHref = getOffer("up6-6k")?.next ?? "/thank-you";

  return <BoostOfferShowcase config={CONFIG} cards={cards} skipHref={skipHref} />;
}
