// Filtros compartilhados pela listagem de pedidos e pela exportação CSV do admin.
import { ORDER_STATUSES } from "./db";

export interface OrderFilters {
  q: string;
  status: string;
  product: string;
  kind: string;
  from: number | null;
  to: number | null;
}

export function readFilters(url: URL): OrderFilters {
  const p = url.searchParams;
  const date = (v: string | null, end = false) => {
    if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    // datas do painel em horário de Brasília (UTC-3)
    return Date.parse(`${v}T${end ? "23:59:59.999" : "00:00:00"}-03:00`);
  };
  return {
    q: (p.get("q") ?? "").trim().replace(/^@/, ""),
    status: p.get("status") ?? "",
    product: p.get("product") ?? "",
    kind: p.get("kind") ?? "",
    from: date(p.get("from")),
    to: date(p.get("to"), true),
  };
}

export function whereClause(f: OrderFilters) {
  const parts: string[] = [];
  const args: unknown[] = [];
  if (f.q) {
    parts.push("(email LIKE ? OR instagram_username LIKE ? OR id = ? OR sale_id = ?)");
    args.push(`%${f.q}%`, `%${f.q}%`, f.q, f.q);
  }
  if (f.status === "attention") parts.push("status IN ('paid','manual','dispatch_error')");
  else if (f.status === "paid_any") parts.push("paid_at IS NOT NULL AND status NOT IN ('refunded','canceled')");
  else if ((ORDER_STATUSES as readonly string[]).includes(f.status)) {
    parts.push("status = ?");
    args.push(f.status);
  }
  if (f.product) {
    parts.push("product = ?");
    args.push(f.product);
  }
  if (f.kind === "main" || f.kind === "offer") {
    parts.push("kind = ?");
    args.push(f.kind);
  }
  if (f.from != null) {
    parts.push("created_at >= ?");
    args.push(f.from);
  }
  if (f.to != null) {
    parts.push("created_at <= ?");
    args.push(f.to);
  }
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", args };
}
