import { db } from "./db";

export async function kvGet(key: string): Promise<string | null> {
  const row = await (await db())
    .prepare("SELECT value FROM kv_store WHERE key = ? AND (expires_at IS NULL OR expires_at > ?)")
    .bind(key, Date.now())
    .first<{ value: string }>();
  return row?.value ?? null;
}

export async function kvSet(key: string, value: string) {
  await (await db())
    .prepare(
      "INSERT INTO kv_store (key, value, expires_at) VALUES (?, ?, NULL) ON CONFLICT(key) DO UPDATE SET value = excluded.value, expires_at = NULL",
    )
    .bind(key, value)
    .run();
}

/** Lock atômico entre invocações. Só pega se não existir ou se tiver expirado. */
export async function tryAcquireLock(key: string, ttlMs: number): Promise<boolean> {
  const now = Date.now();
  const result = await (await db())
    .prepare(
      "INSERT INTO kv_store (key, value, expires_at) VALUES (?, '1', ?) ON CONFLICT(key) DO UPDATE SET expires_at = excluded.expires_at WHERE kv_store.expires_at < ?",
    )
    .bind(key, now + ttlMs, now)
    .run();
  return result.meta.changes > 0;
}

export async function releaseLock(key: string) {
  await (await db()).prepare("DELETE FROM kv_store WHERE key = ?").bind(key).run();
}

/** Contador por janela fixa. Retorna false quando passa do limite. */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = Date.now();
  const row = await (await db())
    .prepare(
      `INSERT INTO kv_store (key, value, expires_at) VALUES (?1, '1', ?2)
       ON CONFLICT(key) DO UPDATE SET
         value = CASE WHEN kv_store.expires_at < ?3 THEN '1' ELSE CAST(CAST(kv_store.value AS INTEGER) + 1 AS TEXT) END,
         expires_at = CASE WHEN kv_store.expires_at < ?3 THEN ?2 ELSE kv_store.expires_at END
       RETURNING value`,
    )
    .bind(`rate:${key}`, now + windowMs, now)
    .first<{ value: string }>();
  return Number(row?.value ?? 0) <= limit;
}
