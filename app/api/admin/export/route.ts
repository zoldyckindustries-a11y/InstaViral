import { requireAdmin } from "@/lib/admin-auth";
import { readFilters, whereClause } from "@/lib/admin-queries";
import { db, type Order } from "@/lib/db";

const COLUMNS: Array<keyof Order> = [
  "id", "created_at", "paid_at", "status", "kind", "product", "plan_slug", "niche", "followers", "amount",
  "instagram_username", "email", "sale_id", "provider_order_id", "parent_id", "error", "notes",
];

const cell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  // evita injeção de fórmula ao abrir no Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV dos pedidos com os mesmos filtros da listagem. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const where = whereClause(readFilters(new URL(request.url)));
  const { results } = await (await db())
    .prepare(`SELECT * FROM orders ${where.sql} ORDER BY created_at DESC LIMIT 20000`)
    .bind(...where.args)
    .all<Order>();
  const iso = (v: unknown) => (typeof v === "number" ? new Date(v).toISOString() : v);
  const lines = [
    COLUMNS.join(","),
    ...results.map((o) =>
      COLUMNS.map((c) => cell(c === "created_at" || c === "paid_at" ? iso(o[c]) : o[c])).join(","),
    ),
  ];
  return new Response("\uFEFF" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
