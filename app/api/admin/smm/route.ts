import { requireAdmin } from "@/lib/admin-auth";
import { db, type Order } from "@/lib/db";
import {
  getServiceId,
  providerIds,
  setServiceId,
  smmBalance,
  smmCancel,
  smmFollowerServices,
  smmRefill,
  smmRefillStatus,
  syncDispatched,
  type Niche,
} from "@/lib/smm";

/** Machine SMM: serviços de seguidores, serviço escolhido para cada tipo de pedido e saldo. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const force = new URL(request.url).searchParams.get("refresh") === "1";
  const [services, balance, aleatorio, nichado, counts] = await Promise.all([
    smmFollowerServices(force).catch((e) => ({ error: String(e).slice(0, 200) })),
    smmBalance().catch((e) => ({ error: String(e).slice(0, 200) })),
    getServiceId("aleatorio"),
    getServiceId("nichado"),
    (await db())
      .prepare(
        "SELECT SUM(status = 'dispatched') AS running, SUM(status = 'completed') AS completed, SUM(status = 'dispatch_error') AS errors, MAX(provider_synced_at) AS last_sync FROM orders",
      )
      .first(),
  ]);
  return Response.json({ services, balance, selected: { aleatorio, nichado }, counts });
}

async function appendNote(orderId: string, note: string) {
  const stamp = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  await (await db())
    .prepare("UPDATE orders SET notes = TRIM(COALESCE(notes, '') || char(10) || ?), updated_at = ? WHERE id = ?")
    .bind(`[${stamp}] ${note}`, Date.now(), orderId)
    .run();
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const action = String(body?.action ?? "");

  try {
    if (action === "set-service") {
      const niche = body?.niche === "nichado" ? "nichado" : body?.niche === "aleatorio" ? "aleatorio" : null;
      const serviceId = String(body?.serviceId ?? "").trim();
      if (!niche || !/^\d+$/.test(serviceId)) return Response.json({ error: "Dados inválidos." }, { status: 400 });
      const list = await smmFollowerServices();
      if (!list.some((s) => String(s.service) === serviceId))
        return Response.json({ error: "Esse serviço não existe na Machine SMM." }, { status: 400 });
      await setServiceId(niche as Niche, serviceId);
      return Response.json({ ok: true });
    }

    if (action === "sync") return Response.json({ ok: true, ...(await syncDispatched(200)) });

    if (action === "refill-status") {
      const ids = Array.isArray(body?.refillIds) ? body.refillIds.map(String).filter((s) => /^\d+$/.test(s)).slice(0, 100) : [];
      if (!ids.length) return Response.json({ error: "Nenhum refill informado." }, { status: 400 });
      return Response.json({ ok: true, refills: await smmRefillStatus(ids) });
    }

    if (action === "refill" || action === "cancel") {
      const order = await (await db()).prepare("SELECT * FROM orders WHERE id = ?").bind(String(body?.orderId ?? "")).first<Order>();
      if (!order) return Response.json({ error: "Pedido não encontrado." }, { status: 404 });
      const ids = providerIds(order);
      if (!ids.length) return Response.json({ error: "Pedido ainda não foi enviado à Machine SMM." }, { status: 400 });

      if (action === "refill") {
        const results = await smmRefill(ids);
        const ok = results.filter((r) => "refill" in r);
        const fail = results.filter((r) => "error" in r);
        await appendNote(
          order.id,
          `Refill Machine SMM: ${ok.map((r) => `#${r.order} → refill ${"refill" in r ? r.refill : ""}`).join(", ") || "nenhum"}${
            fail.length ? ` | falhas: ${fail.map((r) => `#${r.order} ${"error" in r ? r.error : ""}`).join(", ")}` : ""
          }`,
        );
        return Response.json({ ok: ok.length > 0, results });
      }

      const results = await smmCancel(ids);
      const ok = results.filter((r) => "ok" in r);
      await appendNote(
        order.id,
        `Cancelamento pedido na Machine SMM: ${results.map((r) => `#${r.order} ${"ok" in r ? "ok" : r.error}`).join(", ")}`,
      );
      return Response.json({ ok: ok.length > 0, results });
    }
  } catch (error) {
    return Response.json({ error: String(error).slice(0, 300) }, { status: 502 });
  }
  return Response.json({ error: "Ação inválida." }, { status: 400 });
}
