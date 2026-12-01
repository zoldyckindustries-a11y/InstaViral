import { appEnv } from "./env";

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
];

let ready: Promise<unknown> | null = null;

export async function db(): Promise<D1Database> {
  const database = appEnv().DB;
  ready ??= database.batch(SCHEMA.map((sql) => database.prepare(sql))).catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
  return database;
}

export interface Order {
  id: string;
  instagram_username: string;
  email: string;
  plan_slug: string;
  niche: string;
  followers: number;
  amount: number;
  status: "pending" | "paid" | "dispatching" | "dispatched" | "dispatch_error";
  kind: "main" | "offer";
  parent_id: string | null;
  sale_id: string | null;
  provider_order_id: string | null;
  error: string | null;
  recovery_step: number;
  created_at: number;
  paid_at: number | null;
}
