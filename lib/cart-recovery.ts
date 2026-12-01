// Email de carrinho abandonado (inglês, via Resend).
// Os cupons precisam existir no painel da PerfectPay com o mesmo desconto.
import { db, type Order } from "./db";
import { layout, sendEmail, unsubscribeUrl } from "./email";
import { appEnv } from "./env";
import { releaseLock, tryAcquireLock } from "./kv-store";
import { getPlan, isNiche, isPlaceholder } from "./plans";
import { escapeHtml } from "./security";

const HOUR = 3_600_000;
const STEPS = [
  { step: 1, after: 1 * HOUR, coupon: "25TODAY", off: "25%", subject: "You left your order unfinished" },
  { step: 2, after: 24 * HOUR, coupon: "INSTAFLOW50", off: "50%", subject: "50% off to finish your order" },
];
const MAX_AGE = 72 * HOUR;

export async function runCartRecovery() {
  if (!appEnv().RESEND_API_KEY || !appEnv().SITE_URL) return;
  if (!(await tryAcquireLock("recovery:lock", 4 * 60_000))) return;
  try {
    const database = await db();
    const now = Date.now();
    // o passo mais avançado vem primeiro para ninguém receber dois emails na mesma rodada
    for (const stage of [...STEPS].reverse()) {
      const { results } = await database
        .prepare(
          `SELECT * FROM orders o WHERE status = 'pending' AND kind = 'main' AND recovery_step < ?1
             AND created_at <= ?2 AND created_at > ?3
             AND NOT EXISTS (SELECT 1 FROM unsubscribes u WHERE u.email = o.email)
             AND NOT EXISTS (SELECT 1 FROM orders p WHERE p.email = o.email AND p.paid_at IS NOT NULL AND p.paid_at >= o.created_at)
             AND o.created_at = (SELECT MAX(created_at) FROM orders l WHERE l.email = o.email AND l.status = 'pending')
           LIMIT 5`,
        )
        .bind(stage.step, now - stage.after, now - MAX_AGE)
        .all<Order>();

      for (const order of results) {
        const plan = getPlan(order.plan_slug);
        if (!plan || !isNiche(order.niche)) continue;
        const link = plan.checkout[order.niche].link;
        if (isPlaceholder(link)) continue;
        try {
          await sendEmail({
            to: order.email,
            subject: stage.subject,
            idempotencyKey: `recovery-${order.id}-${stage.step}`,
            html: layout(`<p>Hi! Your ${order.followers.toLocaleString("en-US")} followers order for <strong>@${escapeHtml(order.instagram_username)}</strong> is still waiting.</p>
<p>Use the code <strong>${stage.coupon}</strong> at checkout to get <strong>${stage.off} off</strong>.</p>
<p><a href="${link}" style="display:inline-block;background:#7c3aed;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Finish my order</a></p>
<p style="font-size:12px"><a href="${await unsubscribeUrl(order.email)}">Unsubscribe</a></p>`),
          });
          await database.prepare("UPDATE orders SET recovery_step = ? WHERE id = ?").bind(stage.step, order.id).run();
        } catch (error) {
          console.error("[recovery]", order.id, error);
        }
      }
    }
  } finally {
    await releaseLock("recovery:lock");
  }
}
