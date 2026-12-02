// Todos os emails ao cliente são em inglês e saem pela Resend.
import { BRAND } from "./brand";
import type { Order } from "./db";
import { appEnv } from "./env";
import { escapeHtml, hmac } from "./security";

export async function sendEmail(input: { to: string; subject: string; html: string; idempotencyKey?: string }) {
  const apiKey = appEnv().RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY não configurada");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(input.idempotencyKey ? { "Idempotency-Key": input.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: `${BRAND.name} <${BRAND.fromEmail}>`,
      to: [input.to],
      reply_to: BRAND.replyTo,
      subject: input.subject,
      html: input.html,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

export const layout = (content: string) => `<!doctype html><html><body style="margin:0;background:#f4f4f7;font-family:Arial,sans-serif;color:#1f2937">
<div style="max-width:560px;margin:0 auto;padding:24px">
<h2 style="margin:0 0 16px">${escapeHtml(BRAND.name)}</h2>
<div style="background:#fff;border-radius:12px;padding:24px;line-height:1.6">${content}</div>
<p style="font-size:12px;color:#6b7280">Questions? Just reply to this email.</p>
</div></body></html>`;

const UNIT: Record<Order["product"], string> = {
  followers: "followers",
  likes: "likes",
  views: "video views",
  protection: "",
  shield: "",
};

function describeItem(order: Order) {
  if (order.product === "protection") return "Account Protection";
  if (order.product === "shield") return "Shield";
  return `${order.followers.toLocaleString("en-US")} ${UNIT[order.product] ?? "followers"}`;
}

export function sendOrderConfirmation(order: Order) {
  return sendEmail({
    to: order.email,
    subject: "We received your payment",
    idempotencyKey: `confirm-${order.id}`,
    html: layout(`<p>Thanks for your order!</p>
<p><strong>${escapeHtml(describeItem(order))}</strong> for <strong>@${escapeHtml(order.instagram_username)}</strong>.</p>
<p>Please keep your profile public until delivery is complete. We will never ask for your Instagram password.</p>
<p>Order ID: ${order.id}</p>`),
  });
}

export async function unsubscribeUrl(email: string) {
  const { SITE_URL, ADMIN_PASSWORD } = appEnv();
  if (!SITE_URL || !ADMIN_PASSWORD) throw new Error("SITE_URL e ADMIN_PASSWORD são necessários");
  const signature = await hmac(ADMIN_PASSWORD, `unsubscribe:${email}`);
  return `${SITE_URL.replace(/\/$/, "")}/api/unsubscribe?email=${encodeURIComponent(email)}&sig=${signature}`;
}

/** Alerta interno. Nunca lança: um alerta que falha não pode quebrar o fluxo de pagamento. */
export async function sendAdminAlert(subject: string, details: string) {
  try {
    await sendEmail({
      to: appEnv().ADMIN_ALERT_EMAIL || BRAND.adminAlertEmail,
      subject: `[alerta] ${subject}`,
      html: `<pre style="white-space:pre-wrap">${escapeHtml(details)}</pre>`,
    });
  } catch (error) {
    console.error("[alerta] não enviado:", subject, details, error);
  }
}
