import { db } from "@/lib/db";
import { rateLimit } from "@/lib/kv-store";
import { getPlan, isNiche, isPlaceholder } from "@/lib/plans";
import { clientIp, EMAIL_RE, IG_RE, normalizeUsername } from "@/lib/security";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const username = normalizeUsername(body?.instagramUsername);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const plan = getPlan(String(body?.planSlug ?? ""));
  const niche = body?.niche;

  if (!IG_RE.test(username)) return Response.json({ error: "Enter a valid Instagram username." }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > 254)
    return Response.json({ error: "Enter a valid email." }, { status: 400 });
  if (!plan || !isNiche(niche)) return Response.json({ error: "Invalid plan." }, { status: 400 });
  if (!(await rateLimit(`preorder:${clientIp(request)}`, 10, 10 * 60_000)))
    return Response.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });

  const database = await db();
  const existing = await database
    .prepare(
      "SELECT id FROM orders WHERE email = ? AND instagram_username = ? AND plan_slug = ? AND niche = ? AND status = 'pending' AND created_at > ?",
    )
    .bind(email, username, plan.slug, niche, Date.now() - 3_600_000)
    .first<{ id: string }>();

  const id = existing?.id ?? crypto.randomUUID();
  if (!existing) {
    await database
      .prepare(
        "INSERT INTO orders (id, instagram_username, email, plan_slug, niche, followers, amount, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(id, username, email, plan.slug, niche, plan.followers, plan.price, Date.now())
      .run();
  }

  // o link vem sempre do servidor
  const redirectUrl = plan.checkout[niche].link;
  return Response.json({ orderId: id, redirectUrl, checkoutReady: !isPlaceholder(redirectUrl) });
}
