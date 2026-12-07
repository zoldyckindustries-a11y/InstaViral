import { requireAdmin } from "@/lib/admin-auth";
import { readFilters, whereClause } from "@/lib/admin-queries";
import { db, ORDER_STATUSES, type Order } from "@/lib/db";
import { normalizeUsername, IG_RE } from "@/lib/security";
import { dispatchOrder } from "@/lib/smm";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 300, 1), 2000);
  const where = whereClause(readFilters(url));
  const database = await db();
  const [{ results }, total] = await Promise.all([
    database
      .prepare(`SELECT * FROM orders ${where.sql} ORDER BY created_at DESC LIMIT ${limit}`)
      .bind(...where.args)
      .all<Order>(),
    database
      .prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN paid_at IS NOT NULL AND status NOT IN ('refunded','canceled') THEN amount END), 0) AS revenue FROM orders ${where.sql}`)
      .bind(...where.args)
      .first<{ n: number; revenue: number }>(),
  ]);
  return Response.json({ orders: results, total: total?.n ?? 0, revenue: total?.revenue ?? 0 });
}

/** Envia (ou reenvia) um pedido pago de seguidores para a Machine SMM. */
export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { orderId?: string } | null;
  return Response.json(await dispatchOrder(String(body?.orderId ?? "")));
}

/** Edição manual: status, anotações e @ do pedido. */
export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as {
    orderId?: unknown;
    status?: unknown;
    notes?: unknown;
    instagramUsername?: unknown;
    providerOrderId?: unknown;
  } | null;
  const id = String(body?.orderId ?? "");
  const sets: string[] = [];
  const args: unknown[] = [];

  if (body?.status !== undefined) {
    const status = String(body.status);
    if (!(ORDER_STATUSES as readonly string[]).includes(status) || status === "dispatching")
      return Response.json({ error: "Status inválido." }, { status: 400 });
    sets.push("status = ?");
    args.push(status);
    // marcar como pago à mão registra a data do pagamento
    if (["paid", "manual", "dispatched", "completed"].includes(status)) {
      sets.push("paid_at = COALESCE(paid_at, ?)");
      args.push(Date.now());
    }
  }
  if (body?.notes !== undefined) {
    sets.push("notes = ?");
    args.push(String(body.notes).slice(0, 4000) || null);
  }
  if (body?.instagramUsername !== undefined) {
    const username = normalizeUsername(body.instagramUsername);
    if (!IG_RE.test(username)) return Response.json({ error: "@ inválido." }, { status: 400 });
    sets.push("instagram_username = ?");
    args.push(username);
  }
  if (body?.providerOrderId !== undefined) {
    sets.push("provider_order_id = ?");
    args.push(String(body.providerOrderId).trim() || null);
  }
  if (!sets.length) return Response.json({ error: "Nada para alterar." }, { status: 400 });

  sets.push("updated_at = ?");
  args.push(Date.now());
  const order = await (await db())
    .prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ? RETURNING *`)
    .bind(...args, id)
    .first<Order>();
  if (!order) return Response.json({ error: "Pedido não encontrado." }, { status: 404 });
  return Response.json({ ok: true, order });
}

/** Apaga apenas pedidos que nunca foram pagos (testes, carrinhos abandonados). */
export async function DELETE(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { orderIds?: unknown } | null;
  const ids = Array.isArray(body?.orderIds) ? body.orderIds.filter((v) => typeof v === "string").slice(0, 500) : [];
  if (!ids.length) return Response.json({ error: "Nenhum pedido informado." }, { status: 400 });
  const result = await (await db())
    .prepare("DELETE FROM orders WHERE id IN (SELECT value FROM json_each(?)) AND paid_at IS NULL AND status IN ('pending','canceled')")
    .bind(JSON.stringify(ids))
    .run();
  return Response.json({ ok: true, deleted: result.meta.changes ?? 0 });
}
