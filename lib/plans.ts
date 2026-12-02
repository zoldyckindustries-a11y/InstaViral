// ÚNICA fonte de planos, preços e links de checkout (site, servidor e webhook leem daqui).
// planCode = valor que a PerfectPay envia em `plan.code` no webhook.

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
  // Misto: produto PPPBFQIR "InstaFlash - Followers"; nichado: PPPBFQJ1 "InstaFlash - Niche Followers".
  plan(
    "2k",
    2_000,
    14.9,
    { link: "https://go.centerpag.com/PPU38CQI5NL", planCode: "PPLQQR55Q" },
    { link: "https://go.centerpag.com/PPU38CQI5OG", planCode: "PPLQQR569" },
  ),
  plan("6k", 6_000, 29.9, { link: "https://go.centerpag.com/PPU38CQI5NM", planCode: "PPLQQR55R" }, { link: "https://go.centerpag.com/PPU38CQI5OH", planCode: "PPLQQR56A" }),
  plan("10k", 10_000, 44.9, { link: "https://go.centerpag.com/PPU38CQI5NN", planCode: "PPLQQR55S" }, { link: "https://go.centerpag.com/PPU38CQI5OI", planCode: "PPLQQR56B" }),
  plan("20k", 20_000, 79.9, { link: "https://go.centerpag.com/PPU38CQI5NO", planCode: "PPLQQR55T" }, { link: "https://go.centerpag.com/PPU38CQI5OJ", planCode: "PPLQQR56C" }),
  plan("40k", 40_000, 139.9, { link: "https://go.centerpag.com/PPU38CQI5NP", planCode: "PPLQQR55U" }, { link: "https://go.centerpag.com/PPU38CQI5OK", planCode: "PPLQQR56D" }),
  plan("100k", 100_000, 299.9, { link: "https://go.centerpag.com/PPU38CQI5NQ", planCode: "PPLQQR55V" }, { link: "https://go.centerpag.com/PPU38CQI5OL", planCode: "PPLQQR56E" }),
  plan("200k", 200_000, 549.9, { link: "https://go.centerpag.com/PPU38CQI5NR", planCode: "PPLQQR560" }, { link: "https://go.centerpag.com/PPU38CQI5OM", planCode: "PPLQQR56F" }),
  plan("400k", 400_000, 999.9, { link: "https://go.centerpag.com/PPU38CQI5NS", planCode: "PPLQQR561" }, { link: "https://go.centerpag.com/PPU38CQI5ON", planCode: "PPLQQR56G" }),
];

/** O que a oferta entrega. Só "followers" é enviado automaticamente para a Machine SMM. */
export type ProductKind = "followers" | "likes" | "views" | "protection" | "shield";

export const PRODUCT_LABEL: Record<ProductKind, string> = {
  followers: "Seguidores",
  likes: "Curtidas",
  views: "Visualizações",
  protection: "Proteção de conta",
  shield: "Shield",
};

export interface Offer {
  slug: string;
  product: ProductKind;
  followers: number; // quantidade entregue (seguidores, curtidas ou views)
  price: number;
  checkout: Checkout;
  next: string; // para onde vai ao recusar
  page?: string; // página que mostra a oferta, quando várias opções dividem a mesma página (ex.: /upsell02)
}

function offer(
  slug: string,
  product: ProductKind,
  followers: number,
  price: number,
  checkout: string | Checkout,
  next: string,
): Offer {
  return { slug, product, followers, price, next, checkout: typeof checkout === "string" ? ck(checkout) : checkout };
}

const pp = (link: string, planCode: string): Checkout => ({ link: `https://go.centerpag.com/${link}`, planCode });

// Ofertas pós-compra
export const OFFER_REGISTRY: Offer[] = [
  // /up1 e /down1: produto PPPBFQJ2 "InstaFlash - Shield"
  offer("up1", "shield", 0, 9.9, pp("PPU38CQI5OP", "PPLQQR56H"), "/down1"),
  offer("down1", "shield", 0, 5.9, pp("PPU38CQI5OQ", "PPLQQR56I"), "/up2"),
  // /up2, /up4 e /upsell01: produto PPPBFQJ4 "InstaFlash - Followers Upsell"
  offer("up2", "followers", 5_000, 19.9, pp("PPU38CQI6K6", "PPLQQR5F9"), "/up3"),
  // /up3: produto PPPBFQJ3 "InstaFlash - Account Protection"
  offer("up3", "protection", 0, 12.9, pp("PPU38CQI5OS", "PPLQQR56J"), "/up4"),
  offer("up4", "followers", 20_000, 59.9, pp("PPU38CQI6K7", "PPLQQR5FA"), "/up5"),
  // /up5: produto PPPBFQJ5 "InstaFlash - Likes"
  offer("up5-6k", "likes", 6_000, 27.9, pp("PPU38CQI5P4", "PPLQQR56O"), "/up6"),
  offer("up5-10k", "likes", 10_000, 37.9, pp("PPU38CQI5P5", "PPLQQR56P"), "/up6"),
  offer("up5-40k", "likes", 40_000, 117.9, pp("PPU38CQI5P6", "PPLQQR56Q"), "/up6"),
  offer("up5-100k", "likes", 100_000, 297.9, pp("PPU38CQI5P7", "PPLQQR56R"), "/up6"),
  // /up6: produto PPPBFQJ6 "InstaFlash - Views"
  offer("up6-6k", "views", 6_000, 27.9, pp("PPU38CQI5P9", "PPLQQR56S"), "/upsell01"),
  offer("up6-10k", "views", 10_000, 37.9, pp("PPU38CQI5PA", "PPLQQR56T"), "/upsell01"),
  offer("up6-40k", "views", 40_000, 117.9, pp("PPU38CQI5PB", "PPLQQR56U"), "/upsell01"),
  offer("up6-100k", "views", 100_000, 297.9, pp("PPU38CQI5PC", "PPLQQR56V"), "/upsell01"),
  offer("upsell01", "followers", 3_000, 12.9, pp("PPU38CQI6K8", "PPLQQR5FB"), "/upsell02"),
  // /upsell02: 4 opções na mesma página, produto PPPBFQJ4
  { ...offer("upsell02-20k", "followers", 20_000, 59.9, pp("PPU38CQI5OU", "PPLQQR56K"), "/thank-you"), page: "upsell02" },
  { ...offer("upsell02-100k", "followers", 100_000, 224.9, pp("PPU38CQI5P0", "PPLQQR56L"), "/thank-you"), page: "upsell02" },
  { ...offer("upsell02-200k", "followers", 200_000, 409.9, pp("PPU38CQI5P1", "PPLQQR56M"), "/thank-you"), page: "upsell02" },
  { ...offer("upsell02-400k", "followers", 400_000, 749.9, pp("PPU38CQI5P2", "PPLQQR56N"), "/thank-you"), page: "upsell02" },
];

/** Ofertas exibidas numa página (/up1, /upsell02...). */
export const getPageOffers = (page: string) => OFFER_REGISTRY.filter((o) => (o.page ?? o.slug) === page);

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
