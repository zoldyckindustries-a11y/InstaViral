import { Buffer } from "node:buffer";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db, type Order } from "@/lib/db";
import { layout } from "@/lib/email";
import { processEmailQueue } from "@/lib/email-queue";
import { escapeHtml } from "@/lib/security";

const MAX_RECIPIENTS = 100;

function fill(template: string, order: Order, escape: boolean) {
  const values: Record<string, string> = {
    username: order.instagram_username,
    email: order.email,
    followers: order.followers.toLocaleString("en-US"),
    orderId: order.id,
  };
  return template.replace(/\{\{(\w+)\}\}/g, (all, key) =>
    key in values ? (escape ? escapeHtml(values[key]) : values[key]) : all,
  );
}

// O HTML chega em base64 para firewalls (WAF) não bloquearem o corpo da requisição.
export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as {
    orderIds?: unknown;
    subject?: unknown;
    htmlB64?: unknown;
  } | null;
  const orderIds = Array.isArray(body?.orderIds) ? body.orderIds.filter((v) => typeof v === "string") : [];
  const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
  const template = typeof body?.htmlB64 === "string" ? Buffer.from(body.htmlB64, "base64").toString("utf-8") : "";
  if (!orderIds.length || orderIds.length > MAX_RECIPIENTS || !subject || !template.trim())
    return Response.json({ error: `Informe assunto, mensagem e de 1 a ${MAX_RECIPIENTS} pedidos.` }, { status: 400 });

  const database = await db();
  const { results } = await database
    .prepare(
      "SELECT * FROM orders WHERE id IN (SELECT value FROM json_each(?)) AND email NOT IN (SELECT email FROM unsubscribes)",
    )
    .bind(JSON.stringify(orderIds))
    .all<Order>();
  const recipients = [...new Map(results.map((o) => [o.email, o])).values()];
  if (!recipients.length) return Response.json({ error: "Nenhum destinatário (pedidos não encontrados ou emails descadastrados)." }, { status: 404 });

  const batchId = crypto.randomUUID();
  const insert = database.prepare(
    "INSERT INTO email_queue (batch_id, to_email, subject, html, created_at) VALUES (?, ?, ?, ?, ?)",
  );
  await database.batch(
    recipients.map((o) =>
      insert.bind(batchId, o.email, fill(subject, o, false), layout(fill(template, o, true)), Date.now()),
    ),
  );
  after(() => processEmailQueue()); // começa já; o cron continua o resto
  return Response.json({ batchId, total: recipients.length });
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const row = await (await db())
    .prepare(
      `SELECT COUNT(*) AS total, SUM(status = 'sent') AS sent, SUM(status = 'failed') AS failed,
       MAX(error) AS error FROM email_queue WHERE batch_id = ?`,
    )
    .bind(new URL(request.url).searchParams.get("batchId") ?? "")
    .first();
  return Response.json(row);
}
