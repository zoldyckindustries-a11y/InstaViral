// ÚNICA fonte de planos, preços e links de checkout (site, servidor e webhook leem daqui).
// planCode = valor que a PerfectPay envia em `plan.code` no webhook.
// ATENÇÃO: os preços são provisórios e os links PLACEHOLDER_* precisam ser trocados.

export type Niche = "aleatorio" | "nichado";

export interface Checkout {
  link: string;
  planCode: string;
}

export interface Plan {
  slug: string;
  followers: number;
  price: number; // USD
  checkout: Record<Niche, Checkout>;
}

// Quando o plan.code for diferente do final do link, escreva { link: "...", planCode: "..." }.
const ck = (code: string): Checkout => ({ link: `https://go.centerpag.com/${code}`, planCode: code });

function plan(slug: string, followers: number, price: number, random: Checkout, niched: Checkout): Plan {
  return { slug, followers, price, checkout: { aleatorio: random, nichado: niched } };
}

export const PLAN_REGISTRY: Plan[] = [
  // 2k misto: produto de TESTE na PerfectPay (produto PPPBFQII, plano PPLQQR55D)
  plan(
    "2k",
    2_000,
    14.9,
    { link: "https://go.centerpag.com/PPU38CQI5M8", planCode: "PPLQQR55D" },
    ck("PLACEHOLDER_2K_NICHE"),
  ),
  plan("6k", 6_000, 29.9, ck("PLACEHOLDER_6K"), ck("PLACEHOLDER_6K_NICHE")),
  plan("10k", 10_000, 44.9, ck("PLACEHOLDER_10K"), ck("PLACEHOLDER_10K_NICHE")),
  plan("20k", 20_000, 79.9, ck("PLACEHOLDER_20K"), ck("PLACEHOLDER_20K_NICHE")),
  plan("40k", 40_000, 139.9, ck("PLACEHOLDER_40K"), ck("PLACEHOLDER_40K_NICHE")),
  plan("100k", 100_000, 299.9, ck("PLACEHOLDER_100K"), ck("PLACEHOLDER_100K_NICHE")),
  plan("200k", 200_000, 549.9, ck("PLACEHOLDER_200K"), ck("PLACEHOLDER_200K_NICHE")),
  plan("400k", 400_000, 999.9, ck("PLACEHOLDER_400K"), ck("PLACEHOLDER_400K_NICHE")),
];

export interface Offer {
  slug: string;
  followers: number;
  price: number;
  checkout: Checkout;
  next: string; // para onde vai ao recusar
}

const offer = (slug: string, followers: number, price: number, code: string, next: string): Offer => ({
  slug,
  followers,
  price,
  next,
  checkout: ck(code),
});

// Ofertas pós-compra
export const OFFER_REGISTRY: Offer[] = [
  offer("up1", 2_000, 9.9, "PLACEHOLDER_UP1", "/down1"),
  offer("down1", 1_000, 5.9, "PLACEHOLDER_DOWN1", "/up2"),
  offer("up2", 5_000, 19.9, "PLACEHOLDER_UP2", "/up3"),
  offer("up3", 10_000, 34.9, "PLACEHOLDER_UP3", "/up4"),
  offer("up4", 20_000, 59.9, "PLACEHOLDER_UP4", "/upsell01"),
  offer("upsell01", 3_000, 12.9, "PLACEHOLDER_UPSELL01", "/upsell02"),
  offer("upsell02", 6_000, 22.9, "PLACEHOLDER_UPSELL02", "/thank-you"),
];

export const getPlan = (slug: string) => PLAN_REGISTRY.find((p) => p.slug === slug);
export const getOffer = (slug: string) => OFFER_REGISTRY.find((o) => o.slug === slug);
export const isNiche = (value: unknown): value is Niche => value === "aleatorio" || value === "nichado";
export const isPlaceholder = (link: string) => link.includes("PLACEHOLDER");

export function matchPlanCode(code: string) {
  for (const p of PLAN_REGISTRY) {
    for (const niche of ["aleatorio", "nichado"] as const) {
      if (p.checkout[niche].planCode === code) return { type: "plan" as const, plan: p, niche };
    }
  }
  const found = OFFER_REGISTRY.find((o) => o.checkout.planCode === code);
  return found ? { type: "offer" as const, offer: found } : null;
}
