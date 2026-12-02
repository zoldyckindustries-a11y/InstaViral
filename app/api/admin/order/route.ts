import { requireAdmin } from "@/lib/admin-auth";
import { db, type Order } from "@/lib/db";
import { smmOrderStatus } from "@/lib/smm";

/** Detalhe de um pedido: pedido principal/ofertas ligadas, histórico do cliente, webhooks e andamento na Machine SMM. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const database = await db();
  const order = await database.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Order>();
  if (!order) return Response.json({ error: "Pedido não encontrado." }, { status: 404 });

  const rootId = order.parent_id ?? order.id;
  const [family, history, events] = await Promise.all([
    database
      .prepare("SELECT * FROM orders WHERE (id = ?1 OR parent_id = ?1) AND id != ?2 ORDER BY created_at")
      .bind(rootId, order.id)
      .all<Order>(),
    database
      .prepare("SELECT * FROM orders WHERE email = ? AND id != ? ORDER BY created_at DESC LIMIT 50")
      .bind(order.email, order.id)
      .all<Order>(),
    database
      .prepare(
        "SELECT id, received_at, sale_id, sale_status, plan_code, amount, result FROM webhook_events WHERE order_id = ?1 OR (sale_id IS NOT NULL AND sale_id = ?2) ORDER BY received_at DESC LIMIT 20",
      )
      .bind(order.id, order.sale_id)
      .all(),
  ]);

  let smm: Awaited<ReturnType<typeof smmOrderStatus>> | { error: string } | null = null;
  if (order.provider_order_id) {
    smm = await smmOrderStatus(order.provider_order_id).catch((error) => ({ error: String(error).slice(0, 200) }));
  }
  return Response.json({ order, family: family.results, history: history.results, events: events.results, smm });
}
