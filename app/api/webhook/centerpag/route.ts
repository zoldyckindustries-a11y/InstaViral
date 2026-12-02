import { after } from "next/server";
import { db, type Order } from "@/lib/db";
import { sendAdminAlert, sendOrderConfirmation } from "@/lib/email";
import { appEnv } from "@/lib/env";
import { dispatchOrder } from "@/lib/smm";
import { matchPlanCode, PRODUCT_LABEL } from "@/lib/plans";
import { safeEqual } from "@/lib/security";

// sale_status_enum da PerfectPay
const APPROVED = 2;
const REFUNDED = 7;
const CHARGEBACK = 9;
const DAY = 86_400_000;

interface Payload {
  token?: string;
  code?: string; // código da venda
  sale_status_enum?: number | string;
  sale_amount?: number | string;
  customer?: { email?: string };
  plan?: { code?: string };
}

const reply = (status: string) => Response.json({ ok: true, results: [{ status }] });

export async function POST(request: Request) {
  const expected = appEnv().CENTERPAG_WEBHOOK_TOKEN;
  if (!expected) return Response.json({ ok: false, error: "webhook not configured" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as Payload | null;
  if (!body || typeof body.token !== "string" || !(await safeEqual(body.token, expected)))
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const status = Number(body.sale_status_enum);
  const email = String(body.customer?.email ?? "").trim().toLowerCase();
  const code = String(body.plan?.code ?? "");
  const saleId = body.code ? String(body.code) : null;
  const amount = Number(body.sale_amount) || null;
  const database = await db();

  // registro de todos os eventos (aba Webhooks do admin); o token nunca é salvo
  const log = async (result: string, orderId: string | null = null) => {
    const { token: _token, ...rest } = body;
    await database
      .prepare(
        "INSERT INTO webhook_events (received_at, sale_id, sale_status, plan_code, email, amount, result, order_id, payload) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(Date.now(), saleId, Number.isFinite(status) ? status : null, code, email, amount, result, orderId, JSON.stringify(rest).slice(0, 8000))
      .run()
      .catch(() => {});
    return reply(result);
  };

  if ((status === REFUNDED || status === CHARGEBACK) && saleId) {
    const label = status === REFUNDED ? "estorno" : "chargeback";
    const refunded = await database
      .prepare(
        "UPDATE orders SET status = 'refunded', notes = TRIM(COALESCE(notes, '') || char(10) || ?1), updated_at = ?2 WHERE sale_id = ?3 RETURNING *",
      )
      .bind(`[${new Date().toISOString().slice(0, 10)}] ${label} recebido da PerfectPay`, Date.now(), saleId)
      .first<Order>();
    after(() =>
      sendAdminAlert(
        `${label} recebido`,
        `venda: ${saleId}\nemail: ${email}\n${refunded ? `pedido ${refunded.id} (@${refunded.instagram_username}) marcado como estornado` : "nenhum pedido com esse código de venda"}`,
      ),
    );
    return log(refunded ? "refunded" : "refund_without_order", refunded?.id ?? null);
  }

  if (status !== APPROVED) return log("ignored_status");

  const match = matchPlanCode(code);
  const context = `email: ${email}\nplan.code: ${code}\nvenda: ${saleId}\nvalor: ${amount}`;

  if (!email || !match) {
    after(() => sendAdminAlert("pagamento com email ou plan.code desconhecido", context));
    return log("unknown_plan");
  }

  if (saleId && (await database.prepare("SELECT 1 FROM orders WHERE sale_id = ?").bind(saleId).first()))
    return log("duplicate");

  const slug = match.type === "plan" ? match.plan.slug : match.offer.slug;
  const niche = match.type === "plan" ? match.niche : null;
  const product = match.type === "plan" ? "followers" : match.offer.product;

  // sem código de venda não há como distinguir um reenvio: bloqueia repetição em 24h
  if (!saleId) {
    const recent = await database
      .prepare(
        "SELECT 1 FROM orders WHERE email = ?1 AND plan_slug = ?2 AND (?3 IS NULL OR niche = ?3) AND paid_at > ?4",
      )
      .bind(email, slug, niche, Date.now() - DAY)
      .first();
    if (recent) return log("duplicate");
  }

  let order: Order | null = null;

  if (match.type === "plan") {
    order = await database
      .prepare(
        `UPDATE orders SET status = 'paid', paid_at = ?1, sale_id = ?2, amount = COALESCE(?3, amount), updated_at = ?1
         WHERE status = 'pending' AND id = (
           SELECT id FROM orders WHERE email = ?4 AND plan_slug = ?5 AND niche = ?6 AND kind = 'main' AND status = 'pending'
           ORDER BY created_at DESC LIMIT 1)
         RETURNING *`,
      )
      .bind(Date.now(), saleId, amount, email, slug, niche)
      .first<Order>();
  } else {
    const parent = await database
      .prepare(
        "SELECT * FROM orders WHERE email = ? AND kind = 'main' AND paid_at IS NOT NULL ORDER BY paid_at DESC LIMIT 1",
      )
      .bind(email)
      .first<Order>();
    if (parent) {
      // só seguidores são entregues automaticamente; o resto entra na fila manual do admin
      const initial = product === "followers" ? "paid" : "manual";
      order = await database
        .prepare(
          `INSERT OR IGNORE INTO orders (id, instagram_username, email, plan_slug, niche, followers, amount, status, kind, parent_id, sale_id, product, created_at, paid_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'offer', ?9, ?10, ?11, ?12, ?12, ?12) RETURNING *`,
        )
        .bind(
          crypto.randomUUID(),
          parent.instagram_username,
          email,
          slug,
          parent.niche,
          match.offer.followers,
          amount ?? match.offer.price,
          initial,
          parent.id,
          saleId,
          product,
          Date.now(),
        )
        .first<Order>();
    }
  }

  if (!order) {
    after(() => sendAdminAlert("pagamento aprovado sem pedido correspondente", context));
    return log("no_matching_order");
  }

  const paid = order;
  after(async () => {
    try {
      await sendOrderConfirmation(paid);
    } catch (error) {
      await sendAdminAlert("email de confirmação falhou", `${context}\n${error}`);
    }
    if (paid.product === "followers") await dispatchOrder(paid.id);
    else
      await sendAdminAlert(
        `entrega manual: ${PRODUCT_LABEL[paid.product]}`,
        `@${paid.instagram_username} comprou ${slug} (${paid.followers.toLocaleString("pt-BR")} ${PRODUCT_LABEL[paid.product]}).\nEntregue manualmente e marque como entregue no /admin.\n\n${context}`,
      );
  });
  return log(paid.product === "followers" ? "marked_paid" : "manual_queue", paid.id);
}
