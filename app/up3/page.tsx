import type { Metadata } from "next";
import Up3Showcase from "@/components/Up3Showcase";
import { BRAND } from "@/lib/brand";
import { getOffer, isPlaceholder } from "@/lib/plans";

export const metadata: Metadata = {
  title: `Protect Your Instagram Account — ${BRAND.name}`,
  robots: { index: false },
};

export default function Up3Page() {
  const offer = getOffer("up3");
  const price = offer?.price ?? 29.9;
  const checkoutLink = offer?.checkout.link ?? "";
  const skipHref = offer?.next ?? "/up4";

  return (
    <Up3Showcase
      brandName={BRAND.name}
      price={price}
      checkoutLink={checkoutLink}
      isPlaceholder={isPlaceholder(checkoutLink)}
      skipHref={skipHref}
    />
  );
}
