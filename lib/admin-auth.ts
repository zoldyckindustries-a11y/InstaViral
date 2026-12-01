import { appEnv } from "./env";
import { hmac, safeEqual } from "./security";

// A senha fica só no servidor. O navegador recebe um cookie HttpOnly assinado e com validade.
const COOKIE = "admin_session";
const TTL_MS = 12 * 60 * 60 * 1000;

export async function createSessionCookie(request: Request) {
  const expires = String(Date.now() + TTL_MS);
  const signature = await hmac(appEnv().ADMIN_PASSWORD!, `admin:${expires}`);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${expires}.${signature}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TTL_MS / 1000}${secure}`;
}

export const clearSessionCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;

export async function isAdmin(request: Request) {
  const password = appEnv().ADMIN_PASSWORD;
  if (!password) return false;
  const match = request.headers.get("cookie")?.match(new RegExp(`${COOKIE}=(\\d+)\\.([a-f0-9]+)`));
  if (!match || Number(match[1]) < Date.now()) return false;
  return safeEqual(match[2], await hmac(password, `admin:${match[1]}`));
}

/** Retorna uma Response de erro, ou null se pode seguir. */
export async function requireAdmin(request: Request): Promise<Response | null> {
  return (await isAdmin(request)) ? null : Response.json({ error: "unauthorized" }, { status: 401 });
}
