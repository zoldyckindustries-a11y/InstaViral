import { appEnv } from "@/lib/env";
import { rateLimit } from "@/lib/kv-store";
import { clientIp, IG_RE, normalizeUsername } from "@/lib/security";

// Prévia do perfil via HikerAPI (cada consulta é paga, por isso o limite por IP).
export async function GET(request: Request) {
  const username = normalizeUsername(new URL(request.url).searchParams.get("username"));
  const key = appEnv().HIKERAPI_KEY;
  if (!IG_RE.test(username) || !key) return Response.json({ available: false });
  if (!(await rateLimit(`profile:${clientIp(request)}`, 15, 10 * 60_000)))
    return Response.json({ available: false }, { status: 429 });

  try {
    const response = await fetch(`https://api.hikerapi.com/v1/user/by/username?username=${encodeURIComponent(username)}`, {
      headers: { "x-access-key": key, accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status === 404) return Response.json({ available: true, found: false });
    if (!response.ok) return Response.json({ available: false });
    const user = (await response.json()) as { full_name?: string; is_private?: boolean; follower_count?: number };
    return Response.json({
      available: true,
      found: true,
      fullName: user.full_name ?? "",
      isPrivate: !!user.is_private,
      followers: user.follower_count ?? null,
    });
  } catch {
    // a prévia é opcional: nunca bloqueia a compra
    return Response.json({ available: false });
  }
}
