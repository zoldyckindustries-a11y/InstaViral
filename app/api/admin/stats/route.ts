import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

const DAY = 86_400_000;
// "venda válida": paga e não estornada/cancelada
const PAID = "paid_at IS NOT NULL AND status NOT IN ('refunded','canceled')";
// dias no horário de Brasília
const DAY_EXPR = (col: string) => `date(${col} / 1000, 'unixepoch', '-3 hours')`;

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const days = Math.min(Math.max(Number(new URL(request.url).searchParams.get("days")) || 30, 1), 365);
  const now = Date.now();
  const since = now - days * DAY;
  const prevSince = since - days * DAY;
  const database = await db();

  const q = (sql: string, ...args: unknown[]) => database.prepare(sql).bind(...args);
  const [kpi, prev, funnel, daily, byPlan, byProduct, byNiche, statusRows, attention, today, refunds, emails, webhooks] =
    await database.batch<Record<string, unknown>>([
      q(`SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue, COUNT(DISTINCT email) AS customers FROM orders WHERE ${PAID} AND paid_at >= ?`, since),
      q(`SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue FROM orders WHERE ${PAID} AND paid_at >= ? AND paid_at < ?`, prevSince, since),
      q(
        `SELECT COUNT(*) AS created, SUM(paid_at IS NOT NULL) AS paid,
         (SELECT COUNT(DISTINCT parent_id) FROM orders o WHERE o.kind = 'offer' AND o.paid_at >= ?1 AND o.status NOT IN ('refunded','canceled')) AS with_upsell,
         (SELECT COALESCE(SUM(amount),0) FROM orders o WHERE o.kind = 'offer' AND o.paid_at >= ?1 AND o.status NOT IN ('refunded','canceled')) AS upsell_revenue
         FROM orders WHERE kind = 'main' AND created_at >= ?1`,
        since,
      ),
      q(
        `SELECT ${DAY_EXPR("paid_at")} AS day, COUNT(*) AS orders, SUM(amount) AS revenue
         FROM orders WHERE ${PAID} AND paid_at >= ? GROUP BY day ORDER BY day`,
        since,
      ),
      q(`SELECT plan_slug AS key, product, COUNT(*) AS orders, SUM(amount) AS revenue FROM orders WHERE ${PAID} AND paid_at >= ? GROUP BY plan_slug, product ORDER BY revenue DESC`, since),
      q(`SELECT product AS key, COUNT(*) AS orders, SUM(amount) AS revenue FROM orders WHERE ${PAID} AND paid_at >= ? GROUP BY product ORDER BY revenue DESC`, since),
      q(`SELECT niche AS key, COUNT(*) AS orders, SUM(amount) AS revenue FROM orders WHERE ${PAID} AND kind = 'main' AND paid_at >= ? GROUP BY niche`, since),
      q(`SELECT status AS key, COUNT(*) AS n FROM orders GROUP BY status`),
      q(`SELECT SUM(status = 'paid') AS paid, SUM(status = 'manual') AS manual, SUM(status = 'dispatch_error') AS errors, SUM(status = 'dispatching') AS dispatching FROM orders`),
      q(`SELECT COUNT(*) AS orders, COALESCE(SUM(amount),0) AS revenue FROM orders WHERE ${PAID} AND ${DAY_EXPR("paid_at")} = ${DAY_EXPR("?")}`, now),
      q(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amount FROM orders WHERE status = 'refunded' AND COALESCE(updated_at, paid_at) >= ?`, since),
      q(`SELECT COUNT(*) AS total, SUM(status = 'sent') AS sent, SUM(status = 'failed') AS failed, SUM(status = 'queued') AS queued FROM email_queue WHERE created_at >= ?`, since),
      q(`SELECT result AS key, COUNT(*) AS n FROM webhook_events WHERE received_at >= ? GROUP BY result ORDER BY n DESC`, since),
    ]);

  const one = (r: { results: Record<string, unknown>[] }) => r.results[0] ?? {};
  // série completa, com zero nos dias sem venda
  const series: Array<{ day: string; orders: number; revenue: number }> = [];
  const map = new Map(daily.results.map((r) => [String(r.day), r]));
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now - 3 * 3_600_000 - i * DAY).toISOString().slice(0, 10);
    const row = map.get(day);
    series.push({ day, orders: Number(row?.orders ?? 0), revenue: Number(row?.revenue ?? 0) });
  }

  return Response.json({
    days,
    kpi: one(kpi),
    prev: one(prev),
    funnel: one(funnel),
    today: one(today),
    refunds: one(refunds),
    attention: one(attention),
    emails: one(emails),
    series,
    byPlan: byPlan.results,
    byProduct: byProduct.results,
    byNiche: byNiche.results,
    statuses: statusRows.results,
    webhooks: webhooks.results,
  });
}
