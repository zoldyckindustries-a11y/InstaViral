import { runCartRecovery } from "./cart-recovery";
import { processEmailQueue } from "./email-queue";
import { appEnv } from "./env";
import { syncDispatched } from "./smm";

const JOBS: Record<string, Array<() => Promise<unknown>>> = {
  // recuperação de carrinho + andamento das entregas na Machine SMM
  "*/5 * * * *": [runCartRecovery, () => (appEnv().MACHINESMM_API_KEY ? syncDispatched() : Promise.resolve())],
};

export async function runScheduled(cron: string) {
  // o cron de minuto em minuto é a fila de emails em massa
  for (const job of JOBS[cron] ?? [processEmailQueue]) {
    try {
      await job();
    } catch (error) {
      console.error(`[cron ${cron}] falhou:`, error);
    }
  }
}
