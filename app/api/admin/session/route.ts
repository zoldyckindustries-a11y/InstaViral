import { clearSessionCookie, createSessionCookie, isAdmin } from "@/lib/admin-auth";
import { appEnv } from "@/lib/env";
import { rateLimit } from "@/lib/kv-store";
import { clientIp, safeEqual } from "@/lib/security";

export async function GET(request: Request) {
  return Response.json({ authenticated: await isAdmin(request) });
}

export async function POST(request: Request) {
  const expected = appEnv().ADMIN_PASSWORD;
  if (!expected) return Response.json({ error: "ADMIN_PASSWORD não configurada" }, { status: 503 });
  if (!(await rateLimit(`login:${clientIp(request)}`, 5, 15 * 60_000)))
    return Response.json({ error: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  if (typeof body?.password !== "string" || !(await safeEqual(body.password, expected)))
    return Response.json({ error: "Senha incorreta" }, { status: 401 });
  return Response.json({ ok: true }, { headers: { "Set-Cookie": await createSessionCookie(request) } });
}

export async function DELETE() {
  return Response.json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookie() } });
}
