import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { dispatchOrder } from "@/lib/smm";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const q = `%${(new URL(request.url).searchParams.get("q") ?? "").trim()}%`;
  const { results } = await (await db())
    .prepare(
      "SELECT * FROM orders WHERE email LIKE ?1 OR instagram_username LIKE ?1 ORDER BY created_at DESC LIMIT 200",
    )
    .bind(q)
    .all();
  return Response.json({ orders: results });
}

/** Envia (ou reenvia) um pedido pago para a Machine SMM. */
export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { orderId?: string } | null;
  return Response.json(await dispatchOrder(String(body?.orderId ?? "")));
}
