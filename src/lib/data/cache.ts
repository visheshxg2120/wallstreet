// Minimal in-memory TTL cache. Lives for the lifetime of the Node process
// running the Next.js server, which is enough to avoid hammering upstream
// APIs (Yahoo Finance / mfapi.in) on every screener render.

type Entry<T> = { value: T; expiresAt: number };

const store = new Map<string, Entry<unknown>>();

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  const now = Date.now();
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await fn();
  store.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export const TTL = {
  QUOTE: 60 * 1000,
  CANDLES: 5 * 60 * 1000,
  FUNDAMENTALS: 30 * 60 * 1000,
  FUND_SEARCH: 60 * 60 * 1000,
  FUND_NAV: 30 * 60 * 1000,
};
