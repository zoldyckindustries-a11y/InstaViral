// Entrega dos seguidores via Machine SMM (https://machinesmm.com/api/v2).
import { db, type Order } from "./db";
import { sendAdminAlert } from "./email";
import { appEnv } from "./env";
import { kvGet, kvSet } from "./kv-store";

const API = "https://machinesmm.com/api/v2";

export interface SmmService {
  service: number;
  name: string;
  type: string;
  category: string;
  rate: number; // preço por 1.000, na moeda da conta
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
}

async function smmCall<T = Record<string, unknown>>(params: Record<string, string>, timeout = 15_000): Promise<T> {
  const key = appEnv().MACHINESMM_API_KEY;
  if (!key) throw new Error("MACHINESMM_API_KEY não configurada");
  const response = await fetch(API, {
    method: "POST",
    body: new URLSearchParams({ key, ...params }),
    signal: AbortSignal.timeout(timeout),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: unknown };
  if (!response.ok || (data && !Array.isArray(data) && data.error))
    throw new Error(String((data as { error?: unknown }).error ?? `Machine SMM HTTP ${response.status}`));
  return data;
}

// ---------- serviços ----------

let servicesCache: { at: number; list: SmmService[] } | null = null;

export async function smmServices(force = false): Promise<SmmService[]> {
  if (!force && servicesCache && Date.now() - servicesCache.at < 10 * 60_000) return servicesCache.list;
  const raw = await smmCall<Array<Record<string, unknown>>>({ action: "services" }, 25_000);
  const list = raw.map((s) => ({
    service: Number(s.service),
    name: String(s.name ?? ""),
    type: String(s.type ?? ""),
    category: String(s.category ?? ""),
    rate: Number(s.rate),
    min: Number(s.min),
    max: Number(s.max),
    refill: !!s.refill,
    cancel: !!s.cancel,
  }));
  servicesCache = { at: Date.now(), list };
  return list;
}

/** Serviços de seguidores do Instagram, do mais barato para o mais caro. */
export async function smmFollowerServices(force = false) {
  return (await smmServices(force))
    .filter((s) => /instagram/i.test(s.category + s.name) && /seguidor|follower/i.test(s.name + s.category))
    .sort((a, b) => a.rate - b.rate);
}

export type Niche = "aleatorio" | "nichado";
const serviceKey = (niche: Niche) => `smm:service:${niche}`;

/** Serviço usado em cada tipo de pedido: o escolhido no admin vale mais que o secret SMM_SERVICE_ID(_NICHE). */
export async function getServiceId(niche: Niche): Promise<string | null> {
  const saved = await kvGet(serviceKey(niche));
  if (saved) return saved;
  const env = appEnv();
  return (niche === "nichado" ? env.SMM_SERVICE_ID_NICHE : env.SMM_SERVICE_ID) || null;
}

export async function setServiceId(niche: Niche, serviceId: string) {
  await kvSet(serviceKey(niche), serviceId);
}

/** Divide a quantidade em partes que caibam no máximo do serviço (ex.: 400k num serviço de até 100k = 4 pedidos). */
export function splitQuantity(quantity: number, max: number): number[] {
  if (!max || quantity <= max) return [quantity];
  const parts = Math.ceil(quantity / max);
  const size = Math.ceil(quantity / parts);
  const out: number[] = [];
  for (let left = quantity; left > 0; left -= size) out.push(Math.min(size, left));
  return out;
}

// ---------- envio ----------

export async function dispatchOrder(orderId: string) {
  const database = await db();
  // "reserva" o pedido de forma atômica: evita comprar duas vezes na Machine SMM
  const order = await database
    .prepare(
      "UPDATE orders SET status = 'dispatching', error = NULL WHERE id = ? AND status IN ('paid','dispatch_error') AND provider_order_id IS NULL RETURNING *",
    )
    .bind(orderId)
    .first<Order>();
  if (!order) return { ok: false, error: "pedido não está pronto para envio" };
  if (order.product && order.product !== "followers") {
    await database.prepare("UPDATE orders SET status = 'manual' WHERE id = ?").bind(order.id).run();
    return { ok: false, error: "este produto é entregue manualmente" };
  }

  const created: string[] = [];
  let service: string | null = null;
  try {
    service = await getServiceId(order.niche === "nichado" ? "nichado" : "aleatorio");
    if (!service) throw new Error("serviço da Machine SMM não escolhido (admin → Sistema → Machine SMM)");

    const info = await smmServices()
      .then((list) => list.find((s) => String(s.service) === service))
      .catch(() => undefined);
    if (info && order.followers < info.min) throw new Error(`quantidade abaixo do mínimo do serviço (${info.min})`);
    const parts = splitQuantity(order.followers, info?.max ?? 0);

    for (const quantity of parts) {
      const data = await smmCall<{ order?: number | string }>(
        {
          action: "add",
          service,
          link: `https://www.instagram.com/${order.instagram_username}/`,
          quantity: String(quantity),
        },
        20_000,
      );
      if (!data.order) throw new Error("Machine SMM não devolveu o número do pedido");
      created.push(String(data.order));
    }

    await database
      .prepare(
        "UPDATE orders SET status = 'dispatched', provider_order_id = ?, provider_service = ?, provider_status = 'Pending', updated_at = ? WHERE id = ?",
      )
      .bind(created.join(","), service, Date.now(), order.id)
      .run();
    return { ok: true, providerOrderIds: created };
  } catch (error) {
    // sem retry automático: em caso de timeout a Machine SMM pode ter criado o pedido
    const message = String(error).slice(0, 500);
    const partial = created.length ? ` (já criados na Machine SMM: ${created.join(", ")})` : "";
    await database
      .prepare("UPDATE orders SET status = 'dispatch_error', error = ?, provider_order_id = ?, provider_service = ?, updated_at = ? WHERE id = ?")
      .bind(message + partial, created.length ? created.join(",") : null, service, Date.now(), order.id)
      .run();
    await sendAdminAlert(
      "falha na entrega Machine SMM",
      `Pedido ${order.id}\n@${order.instagram_username} — ${order.followers}\n${message}${partial}\n\nConfira no painel da Machine SMM antes de reenviar.`,
    );
    return { ok: false, error: message + partial };
  }
}

// ---------- andamento ----------

export interface SmmStatus {
  status: string;
  startCount: number | null;
  remains: number | null;
  charge: number | null;
  currency: string | null;
  error?: string;
}

function parseStatus(d: Record<string, unknown>): SmmStatus {
  if (d.error) return { status: "Error", startCount: null, remains: null, charge: null, currency: null, error: String(d.error) };
  return {
    status: String(d.status ?? ""),
    startCount: d.start_count != null && d.start_count !== "" ? Number(d.start_count) : null,
    remains: d.remains != null && d.remains !== "" ? Number(d.remains) : null,
    charge: d.charge != null && d.charge !== "" ? Number(d.charge) : null,
    currency: d.currency ? String(d.currency) : null,
  };
}

/** Status de vários pedidos da Machine SMM (até 100 por chamada). */
export async function smmStatuses(ids: string[]): Promise<Record<string, SmmStatus>> {
  const out: Record<string, SmmStatus> = {};
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const data = await smmCall<Record<string, Record<string, unknown>>>({ action: "status", orders: chunk.join(",") });
    for (const id of chunk) out[id] = data[id] ? parseStatus(data[id]) : { ...parseStatus({ error: "sem resposta" }) };
  }
  return out;
}

export const providerIds = (o: Pick<Order, "provider_order_id">) =>
  (o.provider_order_id ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** Junta o status das partes de um pedido num status só. */
export function summarize(parts: SmmStatus[]) {
  const names = parts.map((p) => p.status.toLowerCase());
  const remains = parts.reduce((sum, p) => sum + (p.remains ?? 0), 0);
  const charge = parts.reduce((sum, p) => sum + (p.charge ?? 0), 0);
  const label = [...new Set(parts.map((p) => p.status || "?"))].join(" / ");
  const running = names.some((n) => ["pending", "in progress", "processing", ""].includes(n));
  let result: "completed" | "running" | "problem" = "running";
  if (!running && names.every((n) => n === "completed")) result = "completed";
  else if (!running && names.some((n) => n === "partial" || n === "canceled" || n === "cancelled" || n === "error")) result = "problem";
  return { result, label, remains, charge };
}

/** Atualiza os pedidos enviados com o andamento na Machine SMM. Roda no cron e pelo botão do admin. */
export async function syncDispatched(limit = 60) {
  const database = await db();
  const { results } = await database
    .prepare(
      "SELECT * FROM orders WHERE status = 'dispatched' AND provider_order_id IS NOT NULL ORDER BY COALESCE(provider_synced_at, 0) ASC LIMIT ?",
    )
    .bind(limit)
    .all<Order>();
  if (!results.length) return { checked: 0, completed: 0, problems: 0 };

  const statuses = await smmStatuses(results.flatMap(providerIds));
  let completed = 0;
  let problems = 0;
  const now = Date.now();
  const updates: D1PreparedStatement[] = [];

  for (const order of results) {
    const parts = providerIds(order).map((id) => statuses[id]).filter(Boolean);
    if (!parts.length) continue;
    const s = summarize(parts);
    if (s.result === "completed") completed++;
    if (s.result === "problem") {
      problems++;
      await sendAdminAlert(
        "pedido com problema na Machine SMM",
        `Pedido ${order.id}\n@${order.instagram_username} — ${order.followers}\nMachine SMM ${order.provider_order_id}: ${s.label}, faltaram ${s.remains}.\n\nVeja no admin: reenvie o que faltou ou estorne.`,
      );
    }
    const status = s.result === "completed" ? "completed" : s.result === "problem" ? "dispatch_error" : "dispatched";
    const error = s.result === "problem" ? `Machine SMM: ${s.label} (faltaram ${s.remains})` : null;
    updates.push(
      database
        .prepare(
          "UPDATE orders SET status = ?, provider_status = ?, provider_remains = ?, provider_charge = ?, provider_synced_at = ?, error = COALESCE(?, error), updated_at = CASE WHEN status != ? THEN ? ELSE updated_at END WHERE id = ? AND status = 'dispatched'",
        )
        .bind(status, s.label, s.remains, s.charge || null, now, error, status, now, order.id),
    );
  }
  if (updates.length) await database.batch(updates);
  return { checked: results.length, completed, problems };
}

// ---------- reposição e cancelamento ----------

/** Pede reposição (refill) de todas as partes do pedido. Só funciona em serviços com garantia de reposição. */
export async function smmRefill(ids: string[]) {
  const data = await smmCall<unknown>({ action: "refill", orders: ids.join(",") });
  const list = Array.isArray(data) ? (data as Array<{ order: unknown; refill: unknown }>) : [];
  return ids.map((id) => {
    const row = list.find((r) => String(r.order) === id);
    const refill = row?.refill;
    if (refill && typeof refill === "object") return { order: id, error: String((refill as { error?: unknown }).error ?? "erro") };
    return refill != null ? { order: id, refill: String(refill) } : { order: id, error: "sem resposta" };
  });
}

export async function smmRefillStatus(refillIds: string[]) {
  const data = await smmCall<unknown>({ action: "refill_status", refills: refillIds.join(",") });
  const list = Array.isArray(data) ? (data as Array<{ refill: unknown; status: unknown }>) : [];
  return list.map((r) => ({
    refill: String(r.refill),
    status: typeof r.status === "object" ? `erro: ${String((r.status as { error?: unknown })?.error)}` : String(r.status),
  }));
}

/** Pede o cancelamento na Machine SMM (o que não foi entregue volta como saldo). */
export async function smmCancel(ids: string[]) {
  const data = await smmCall<unknown>({ action: "cancel", orders: ids.join(",") });
  const list = Array.isArray(data) ? (data as Array<{ order: unknown; cancel: unknown }>) : [];
  return ids.map((id) => {
    const row = list.find((r) => String(r.order) === id);
    const cancel = row?.cancel;
    if (cancel && typeof cancel === "object") return { order: id, error: String((cancel as { error?: unknown }).error ?? "erro") };
    return cancel != null ? { order: id, ok: true } : { order: id, error: "sem resposta" };
  });
}

// ---------- compat ----------

export async function smmOrderStatus(providerOrderId: string) {
  const ids = providerOrderId.split(",").map((s) => s.trim()).filter(Boolean);
  const map = await smmStatuses(ids);
  const parts = ids.map((id) => ({ id, ...map[id] }));
  const s = summarize(parts);
  return {
    status: s.label,
    startCount: parts[0]?.startCount ?? null,
    remains: s.remains,
    charge: s.charge,
    currency: parts[0]?.currency ?? null,
    parts,
  };
}

export async function smmBalance() {
  const data = await smmCall({ action: "balance" });
  return { balance: Number(data.balance), currency: String(data.currency ?? "") };
}
