import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "instaflashx",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: "instaflash-db" }),
      // troque quando ligar o domínio próprio (usado nos links dos emails)
      SITE_URL: bindings.text("https://instaflashx.zoldyckindustries.workers.dev"),
      // obrigatórios; os demais secrets (Resend, Machine SMM, HikerAPI...) são opcionais e adicionados depois
      ADMIN_PASSWORD: bindings.secret(),
      CENTERPAG_WEBHOOK_TOKEN: bindings.secret(),
      MACHINESMM_API_KEY: bindings.secret(),
      PERFECTPAY_API_KEY: bindings.secret(),
      APIFY_TOKEN: bindings.secret(), // prévia do perfil (nome, seguidores e foto)
    },
    triggers: [
      // fila de emails em massa
      triggers.scheduled({ schedule: "* * * * *" }),
      // recuperação de carrinho
      triggers.scheduled({ schedule: "*/5 * * * *" }),
    ],
  }),
});
