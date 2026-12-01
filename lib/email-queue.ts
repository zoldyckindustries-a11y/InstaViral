import { db } from "./db";
import { sendEmail } from "./email";
import { releaseLock, tryAcquireLock } from "./kv-store";

const BATCH = 10;

export async function processEmailQueue() {
  const database = await db();
  const pending = await database.prepare("SELECT 1 FROM email_queue WHERE status = 'queued' LIMIT 1").first();
  if (!pending || !(await tryAcquireLock("queue:lock", 3 * 60_000))) return;
  try {
    const { results } = await database
      .prepare("SELECT id, to_email, subject, html, batch_id FROM email_queue WHERE status = 'queued' ORDER BY id LIMIT ?")
      .bind(BATCH)
      .all<{ id: number; to_email: string; subject: string; html: string; batch_id: string }>();
    for (const item of results) {
      let status = "sent";
      let failure: string | null = null;
      try {
        await sendEmail({
          to: item.to_email,
          subject: item.subject,
          html: item.html,
          idempotencyKey: `queue-${item.batch_id}-${item.id}`,
        });
      } catch (error) {
        status = "failed";
        failure = String(error).slice(0, 500);
      }
      await database
        .prepare("UPDATE email_queue SET status = ?, error = ? WHERE id = ?")
        .bind(status, failure, item.id)
        .run();
      // o limite padrão da Resend é baixo: espaça os envios
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  } finally {
    await releaseLock("queue:lock");
  }
}
