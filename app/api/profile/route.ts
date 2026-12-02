import { appEnv } from "@/lib/env";
import { rateLimit } from "@/lib/kv-store";
import { clientIp, IG_RE, normalizeUsername } from "@/lib/security";

// Prévia do perfil via Apify (actor dami_studio/instagram-profile-scraper).
// Cada consulta é paga, por isso o limite por IP.
const ACTOR_URL =
  "https://api.apify.com/v2/acts/dami_studio~instagram-profile-scraper/run-sync-get-dataset-items?timeout=40";

interface ApifyRow {
  ok?: boolean;
  errorCode?: string;
  username?: string;
  fullName?: string;
  followersCount?: number;
  followsCount?: number;
  postsCount?: number;
  private?: boolean;
  verified?: boolean;
  profilePicUrl?: string;
  profilePicUrlHD?: string;
}

// O CDN do Instagram bloqueia imagens carregadas por outro site; o servidor baixa e devolve como data URL.
async function fetchPhoto(url?: string): Promise<string | null> {
  if (!url) return null;
  try {
    const host = new URL(url).hostname;
    if (!host.endsWith(".cdninstagram.com") && !host.endsWith(".fbcdn.net")) return null;
    const response = await fetch(url, { signal: AbortSignal.timeout(6_000) });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "image/jpeg";
    if (!type.startsWith("image/")) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > 300_000) return null;
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const username = normalizeUsername(new URL(request.url).searchParams.get("username"));
  const token = appEnv().APIFY_TOKEN;
  if (!IG_RE.test(username) || !token) return Response.json({ available: false });
  if (!(await rateLimit(`profile:${clientIp(request)}`, 15, 10 * 60_000)))
    return Response.json({ available: false }, { status: 429 });

  try {
    const response = await fetch(ACTOR_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ usernames: [username] }),
      signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) return Response.json({ available: false });
    const [row] = (await response.json()) as ApifyRow[];
    if (!row) return Response.json({ available: false });
    if (!row.ok) {
      // NOT_FOUND também cobre conta privada/removida; outros erros não bloqueiam a compra
      return Response.json(row.errorCode === "NOT_FOUND" ? { available: true, found: false } : { available: false });
    }

    return Response.json({
      available: true,
      found: true,
      username: row.username ?? username,
      fullName: row.fullName ?? "",
      isPrivate: !!row.private,
      verified: !!row.verified,
      followers: row.followersCount ?? null,
      following: row.followsCount ?? null,
      posts: row.postsCount ?? null,
      photo: await fetchPhoto(row.profilePicUrl ?? row.profilePicUrlHD),
    });
  } catch {
    // a prévia é opcional: nunca bloqueia a compra
    return Response.json({ available: false });
  }
}
