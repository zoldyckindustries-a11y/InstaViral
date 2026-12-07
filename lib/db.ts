import { appEnv } from "./env";
import type { ProductKind } from "./plans";

// Schema criado automaticamente no primeiro acesso: não há passo de migração no deploy.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    instagram_username TEXT NOT NULL,
    email TEXT NOT NULL,
    plan_slug TEXT NOT NULL,
    niche TEXT NOT NULL,
    followers INTEGER NOT NULL,
    amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    kind TEXT NOT NULL DEFAULT 'main',
    parent_id TEXT,
    sale_id TEXT UNIQUE,
    provider_order_id TEXT,
    error TEXT,
    recovery_step INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    paid_at INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at)`,
  `CREATE TABLE IF NOT EXISTS email_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_id TEXT NOT NULL,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    html TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued',
    error TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS unsubscribes (email TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, expires_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS webhook_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    received_at INTEGER NOT NULL,
    sale_id TEXT,
    sale_status INTEGER,
    plan_code TEXT,
    email TEXT,
    amount REAL,
    result TEXT NOT NULL,
    order_id TEXT,
    payload TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_webhook_received ON webhook_events(received_at)`,
];

// Colunas adicionadas depois: ALTER falha se já existir, então cada uma roda separada e o erro de duplicada é ignorado.
const COLUMNS = [
  `ALTER TABLE orders ADD COLUMN product TEXT NOT NULL DEFAULT 'followers'`,
  `ALTER TABLE orders ADD COLUMN notes TEXT`,
  `ALTER TABLE orders ADD COLUMN updated_at INTEGER`,
  // andamento na Machine SMM (atualizado pelo cron de sincronização)
  `ALTER TABLE orders ADD COLUMN provider_service TEXT`,
  `ALTER TABLE orders ADD COLUMN provider_status TEXT`,
  `ALTER TABLE orders ADD COLUMN provider_remains INTEGER`,
  `ALTER TABLE orders ADD COLUMN provider_charge REAL`,
  `ALTER TABLE orders ADD COLUMN provider_synced_at INTEGER`,
];

async function migrate(database: D1Database) {
  await database.batch(SCHEMA.map((sql) => database.prepare(sql)));
  for (const sql of COLUMNS) {
    try {
      await database.prepare(sql).run();
    } catch (error) {
      if (!/duplicate column/i.test(String(error))) throw error;
    }
  }
}

let ready: Promise<unknown> | null = null;

export async function db(): Promise<D1Database> {
  const database = appEnv().DB;
  ready ??= migrate(database).catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
  return database;
}

// dispatched = enviado à Machine SMM e em andamento; completed = Machine SMM concluiu
// manual = pago, aguardando entrega feita à mão (curtidas, views, proteção)
export const ORDER_STATUSES = [
  "pending",
  "paid",
  "manual",
  "dispatching",
  "dispatched",
  "completed",
  "dispatch_error",
  "refunded",
  "canceled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  id: string;
  instagram_username: string;
  email: string;
  plan_slug: string;
  niche: string;
  followers: number;
  amount: number;
  status: OrderStatus;
  product: ProductKind;
  notes: string | null;
  updated_at: number | null;
  kind: "main" | "offer";
  parent_id: string | null;
  sale_id: string | null;
  provider_order_id: string | null; // um ou mais IDs separados por vírgula (pedidos grandes são divididos)
  provider_service: string | null;
  provider_status: string | null;
  provider_remains: number | null;
  provider_charge: number | null;
  provider_synced_at: number | null;
  error: string | null;
  recovery_step: number;
  created_at: number;
  paid_at: number | null;
}
