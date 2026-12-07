import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { appEnv } from "@/lib/env";
import { isPlaceholder, OFFER_REGISTRY, PLAN_REGISTRY, PRODUCT_LABEL } from "@/lib/plans";
import { getServiceId, smmBalance } from "@/lib/smm";

/** Saúde do sistema: integrações configuradas (só sim/não, nunca o valor), saldo, banco e catálogo. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const env = appEnv();
  const database = await db();

  const [counts, batches, balance] = await Promise.all([
    database.batch<{ n: number }>(
      ["orders", "email_queue", "unsubscribes", "kv_store", "webhook_events"].map((t) =>
        database.prepare(`SELECT COUNT(*) AS n FROM ${t}`),
      ),
    ),
    database
      .prepare(
        `SELECT batch_id, MIN(subject) AS subject, COUNT(*) AS total, SUM(status = 'sent') AS sent,
         SUM(status = 'failed') AS failed, SUM(status = 'queued') AS queued, MIN(created_at) AS created_at
         FROM email_queue GROUP BY batch_id ORDER BY created_at DESC LIMIT 30`,
      )
      .all(),
    env.MACHINESMM_API_KEY ? smmBalance().catch((e) => ({ error: String(e).slice(0, 200) })) : null,
  ]);

  const [serviceMixed, serviceNiche] = await Promise.all([getServiceId("aleatorio"), getServiceId("nichado")]);
  const lastWebhook = await database
    .prepare("SELECT received_at, result FROM webhook_events ORDER BY received_at DESC LIMIT 1")
    .first();

  const catalog = [
    ...PLAN_REGISTRY.flatMap((p) =>
      (["aleatorio", "nichado"] as const).map((niche) => ({
        group: niche === "nichado" ? "Planos nichados" : "Planos mistos",
        slug: p.slug,
        product: PRODUCT_LABEL.followers,
        quantity: p.followers,
        price: p.price,
        link: p.checkout[niche].link,
        planCode: p.checkout[niche].planCode,
        ready: !isPlaceholder(p.checkout[niche].link),
        auto: true,
      })),
    ),
    ...OFFER_REGISTRY.map((o) => ({
      group: "Ofertas pós-compra",
      slug: o.slug,
      product: PRODUCT_LABEL[o.product],
      quantity: o.followers,
      price: o.price,
      link: o.checkout.link,
      planCode: o.checkout.planCode,
      ready: !isPlaceholder(o.checkout.link),
      auto: o.product === "followers",
    })),
  ];

  return Response.json({
    integrations: [
      { name: "Senha do admin", ok: !!env.ADMIN_PASSWORD },
      { name: "Webhook PerfectPay (token)", ok: !!env.CENTERPAG_WEBHOOK_TOKEN },
      { name: "API PerfectPay", ok: !!env.PERFECTPAY_API_KEY },
      { name: "Machine SMM (API)", ok: !!env.MACHINESMM_API_KEY },
      { name: "Machine SMM: serviço misto", ok: !!serviceMixed },
      { name: "Machine SMM: serviço nichado", ok: !!serviceNiche },
      { name: "Resend (emails)", ok: !!env.RESEND_API_KEY },
      { name: "Email de alertas", ok: !!env.ADMIN_ALERT_EMAIL },
      { name: "Apify (prévia do perfil)", ok: !!env.APIFY_TOKEN },
    ],
    siteUrl: env.SITE_URL ?? null,
    webhookUrl: `${new URL(request.url).origin}/api/webhook/centerpag`,
    balance,
    lastWebhook,
    tables: ["orders", "email_queue", "unsubscribes", "kv_store", "webhook_events"].map((name, i) => ({
      name,
      rows: counts[i].results[0]?.n ?? 0,
    })),
    batches: batches.results,
    catalog,
  });
}
