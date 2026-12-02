export type PlatformId = "instagram";

export type ServiceId =
  | "instagram-followers"
  | "instagram-likes"
  | "instagram-views"
  | "instagram-comments";

export interface ServiceTier {
  slug: string;
  quantity: number;
  price: number;
  checkoutLink: string;
  planCode: string;
}

export interface ServiceDefinition {
  id: ServiceId;
  platform: PlatformId;
  shortName: string;
  cardSubtitle: string;
  title: string;
  tiers?: ServiceTier[];
  unitLabel: string;
  targetLabel: string;
  targetPlaceholder: string;
}

const mkTier = (prefix: string, slug: string, quantity: number, price: number): ServiceTier => ({
  slug: `${prefix}-${slug}`,
  quantity,
  price,
  checkoutLink: `https://go.centerpag.com/PLACEHOLDER_${prefix.toUpperCase().replace(/-/g, "_")}_${slug.toUpperCase()}`,
  planCode: `PLACEHOLDER_${prefix.toUpperCase().replace(/-/g, "_")}_${slug.toUpperCase()}`,
});

export const SERVICES_CATALOG: ServiceDefinition[] = [
  {
    id: "instagram-followers",
    platform: "instagram",
    shortName: "Followers",
    cardSubtitle: "Grow your audience",
    title: "Buy Instagram Followers",
    unitLabel: "followers",
    targetLabel: "Instagram username",
    targetPlaceholder: "@yourprofile",
  },
  {
    id: "instagram-likes",
    platform: "instagram",
    shortName: "Likes",
    cardSubtitle: "Give your content a boost",
    title: "Buy Instagram Likes",
    unitLabel: "likes",
    targetLabel: "Instagram post link or @username",
    targetPlaceholder: "https://instagram.com/p/... or @yourprofile",
    tiers: [
      mkTier("ig-likes", "500", 500, 6.9),
      mkTier("ig-likes", "1k", 1_000, 11.9),
      mkTier("ig-likes", "2500", 2_500, 24.9),
      mkTier("ig-likes", "5k", 5_000, 44.9),
    ],
  },
  {
    id: "instagram-views",
    platform: "instagram",
    shortName: "Views",
    cardSubtitle: "Get more eyes on your videos",
    title: "Buy Instagram Views",
    unitLabel: "views",
    targetLabel: "Instagram Reel/Video link or @username",
    targetPlaceholder: "https://instagram.com/reel/... or @yourprofile",
    tiers: [
      mkTier("ig-views", "1k", 1_000, 4.9),
      mkTier("ig-views", "5k", 5_000, 14.9),
      mkTier("ig-views", "10k", 10_000, 24.9),
      mkTier("ig-views", "50k", 50_000, 89.9),
    ],
  },
  {
    id: "instagram-comments",
    platform: "instagram",
    shortName: "Comments",
    cardSubtitle: "Start the conversation",
    title: "Buy Instagram Comments",
    unitLabel: "comments",
    targetLabel: "Instagram post link or @username",
    targetPlaceholder: "https://instagram.com/p/... or @yourprofile",
    tiers: [
      mkTier("ig-comments", "10", 10, 6.9),
      mkTier("ig-comments", "25", 25, 14.9),
      mkTier("ig-comments", "50", 50, 26.9),
      mkTier("ig-comments", "100", 100, 46.9),
    ],
  },
];

export const getServiceById = (id: string) =>
  SERVICES_CATALOG.find((s) => s.id === id);

export function getServiceTier(serviceId: string, tierSlug: string) {
  const service = getServiceById(serviceId);
  if (!service?.tiers) return null;
  const tier = service.tiers.find((t) => t.slug === tierSlug);
  return tier ? { service, tier } : null;
}
