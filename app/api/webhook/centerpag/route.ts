import { after } from "next/server";
import { db, type Order } from "@/lib/db";
import { sendAdminAlert, sendOrderConfirmation } from "@/lib/email";
import { appEnv } from "@/lib/env";
import { dispatchOrder } from "@/lib/smm";
import { matchPlanCode } from "@/lib/plans";
import { safeEqual } from "@/lib/security";

const APPROVED = 2;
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

  if (Number(body.sale_status_enum) !== APPROVED) return reply("ignored_status");

  const email = String(body.customer?.email ?? "").trim().toLowerCase();
  const code = String(body.plan?.code ?? "");
  const saleId = body.code ? String(body.code) : null;
  const amount = Number(body.sale_amount) || null;
  const match = matchPlanCode(code);
  const context = `email: ${email}\nplan.code: ${code}\nvenda: ${saleId}\nvalor: ${amount}`;

  if (!email || !match) {
    after(() => sendAdminAlert("pagamento com email ou plan.code desconhecido", context));
    return reply("unknown_plan");
  }

  const database = await db();
  if (saleId && (await database.prepare("SELECT 1 FROM orders WHERE sale_id = ?").bind(saleId).first()))
    return reply("duplicate");

  const slug = match.type === "plan" ? match.plan.slug : match.offer.slug;
  const niche = match.type === "plan" ? match.niche : null;

  // sem código de venda não há como distinguir um reenvio: bloqueia repetição em 24h
  if (!saleId) {
    const recent = await database
      .prepare(
        "SELECT 1 FROM orders WHERE email = ?1 AND plan_slug = ?2 AND (?3 IS NULL OR niche = ?3) AND paid_at > ?4",
      )
      .bind(email, slug, niche, Date.now() - DAY)
      .first();
    if (recent) return reply("duplicate");
  }

  let order: Order | null = null;

  if (match.type === "plan") {
    order = await database
      .prepare(
        `UPDATE orders SET status = 'paid', paid_at = ?1, sale_id = ?2, amount = COALESCE(?3, amount)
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
      order = await database
        .prepare(
          `INSERT OR IGNORE INTO orders (id, instagram_username, email, plan_slug, niche, followers, amount, status, kind, parent_id, sale_id, created_at, paid_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'paid', 'offer', ?8, ?9, ?10, ?10) RETURNING *`,
        )
        .bind(
          crypto.randomUUID(),
          parent.instagram_username,
          email,
          slug,
          parent.niche,
          match.offer.followers,
          amount ?? match.offer.price,
          parent.id,
          saleId,
          Date.now(),
        )
        .first<Order>();
    }
  }

  if (!order) {
    after(() => sendAdminAlert("pagamento aprovado sem pedido correspondente", context));
    return reply("no_matching_order");
  }

  const paid = order;
  after(async () => {
    try {
      await sendOrderConfirmation(paid);
    } catch (error) {
      await sendAdminAlert("email de confirmação falhou", `${context}\n${error}`);
    }
    await dispatchOrder(paid.id);
  });
  return reply("marked_paid");
}
