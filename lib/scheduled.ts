import { runCartRecovery } from "./cart-recovery";
import { processEmailQueue } from "./email-queue";

export async function runScheduled(cron: string) {
  const job = cron === "*/5 * * * *" ? runCartRecovery : processEmailQueue;
  try {
    await job();
  } catch (error) {
    console.error(`[cron ${cron}] falhou:`, error);
  }
}
