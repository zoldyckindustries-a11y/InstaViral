import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

/** Últimos webhooks recebidos da PerfectPay (sem o token). */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const result = url.searchParams.get("result") ?? "";
  const { results } = await (await db())
    .prepare(
      "SELECT * FROM webhook_events WHERE ?1 = '' OR result = ?1 ORDER BY received_at DESC LIMIT 300",
    )
    .bind(result)
    .all();
  return Response.json({ events: results });
}
