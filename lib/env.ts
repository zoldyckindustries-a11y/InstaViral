import { env } from "cloudflare:workers";

export interface AppEnv {
  DB: D1Database;
  ADMIN_PASSWORD?: string;
  ADMIN_ALERT_EMAIL?: string;
  CENTERPAG_WEBHOOK_TOKEN?: string;
  PERFECTPAY_API_KEY?: string;
  RESEND_API_KEY?: string;
  HIKERAPI_KEY?: string;
  MACHINESMM_API_KEY?: string;
  SMM_SERVICE_ID?: string;
  SMM_SERVICE_ID_NICHE?: string;
  SITE_URL?: string;
}

export const appEnv = () => env as unknown as AppEnv;
