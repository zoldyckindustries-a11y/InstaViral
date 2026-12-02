// Perfil consultado na Apify (via /api/profile), guardado no navegador para não pagar a mesma consulta duas vezes.
export interface IgProfile {
  available: boolean;
  found?: boolean;
  username?: string;
  fullName?: string;
  isPrivate?: boolean;
  verified?: boolean;
  followers?: number | null;
  following?: number | null;
  posts?: number | null;
  photo?: string | null;
}

const key = (username: string) => `ig_profile:${username}`;

export const cleanUsername = (value: string) =>
  value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@+/, "").replace(/[/?#].*$/, "").toLowerCase();

export function cachedProfile(username: string): IgProfile | null {
  try {
    const raw = sessionStorage.getItem(key(username));
    return raw ? (JSON.parse(raw) as IgProfile) : null;
  } catch {
    return null;
  }
}

export async function lookupProfile(username: string): Promise<IgProfile | null> {
  const cached = cachedProfile(username);
  if (cached) return cached;
  const response = await fetch(`/api/profile?username=${encodeURIComponent(username)}`).catch(() => null);
  if (!response?.ok) return null;
  const profile = (await response.json()) as IgProfile;
  if (profile.available) {
    try {
      sessionStorage.setItem(key(username), JSON.stringify(profile));
    } catch {}
  }
  return profile;
}

export const formatCount = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : n.toLocaleString("en-US");
