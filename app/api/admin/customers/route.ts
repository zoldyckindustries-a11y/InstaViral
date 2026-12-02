import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

/** Clientes agrupados por email, com total gasto e perfis usados. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().replace(/^@/, "");
  const { results } = await (await db())
    .prepare(
      `SELECT email,
         GROUP_CONCAT(DISTINCT instagram_username) AS usernames,
         COUNT(*) AS orders,
         SUM(paid_at IS NOT NULL AND status NOT IN ('refunded','canceled')) AS paid_orders,
         COALESCE(SUM(CASE WHEN paid_at IS NOT NULL AND status NOT IN ('refunded','canceled') THEN amount END), 0) AS spent,
         SUM(status = 'refunded') AS refunds,
         MIN(created_at) AS first_seen,
         MAX(COALESCE(paid_at, created_at)) AS last_seen,
         EXISTS(SELECT 1 FROM unsubscribes u WHERE u.email = orders.email) AS unsubscribed
       FROM orders
       WHERE ?1 = '' OR email LIKE ?2 OR instagram_username LIKE ?2
       GROUP BY email
       ORDER BY spent DESC, last_seen DESC
       LIMIT 500`,
    )
    .bind(q, `%${q}%`)
    .all();
  return Response.json({ customers: results });
}
