// Entrega dos seguidores via Machine SMM.
import { db, type Order } from "./db";
import { sendAdminAlert } from "./email";
import { appEnv } from "./env";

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

  try {
    const { MACHINESMM_API_KEY, SMM_SERVICE_ID, SMM_SERVICE_ID_NICHE } = appEnv();
    const service = order.niche === "nichado" ? SMM_SERVICE_ID_NICHE : SMM_SERVICE_ID;
    if (!MACHINESMM_API_KEY || !service) throw new Error("MACHINESMM_API_KEY ou ID de serviço não configurado");

    const response = await fetch("https://machinesmm.com/api/v2", {
      method: "POST",
      body: new URLSearchParams({
        key: MACHINESMM_API_KEY,
        action: "add",
        service,
        link: `https://www.instagram.com/${order.instagram_username}/`,
        quantity: String(order.followers),
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await response.json()) as { order?: number | string; error?: string };
    if (!response.ok || !data.order) throw new Error(data.error || `Machine SMM HTTP ${response.status}`);

    await database
      .prepare("UPDATE orders SET status = 'dispatched', provider_order_id = ? WHERE id = ?")
      .bind(String(data.order), order.id)
      .run();
    return { ok: true };
  } catch (error) {
    // sem retry automático: em caso de timeout a Machine SMM pode ter criado o pedido
    const message = String(error).slice(0, 500);
    await database
      .prepare("UPDATE orders SET status = 'dispatch_error', error = ? WHERE id = ?")
      .bind(message, order.id)
      .run();
    await sendAdminAlert(
      "falha na entrega Machine SMM",
      `Pedido ${order.id}\n@${order.instagram_username} — ${order.followers}\n${message}\n\nConfira no painel da Machine SMM antes de reenviar.`,
    );
    return { ok: false, error: message };
  }
}
