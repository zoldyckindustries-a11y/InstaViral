import { db } from "@/lib/db";
import { appEnv } from "@/lib/env";
import { hmac, safeEqual } from "@/lib/security";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const email = params.get("email") ?? "";
  const secret = appEnv().ADMIN_PASSWORD;
  if (!secret || !(await safeEqual(params.get("sig") ?? "", await hmac(secret, `unsubscribe:${email}`))))
    return new Response("Invalid link.", { status: 400 });
  await (await db()).prepare("INSERT OR IGNORE INTO unsubscribes (email) VALUES (?)").bind(email).run();
  return new Response("You have been unsubscribed.");
}
