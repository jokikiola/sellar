/**
 * Process-local sliding window. Counters live in this Map, so they reset on
 * restart and are not shared across server instances. That is enough for a
 * single Node process. At scale, move the store to Redis (shared keys with a
 * TTL) or to the database so every instance sees the same counts.
 */
export function takeRateLimitSlot(
  store: Map<string, number[]>,
  key: string,
  max: number,
  windowMs: number,
  now = Date.now(),
) {
  const recent = (store.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= max) {
    store.set(key, recent);
    return false;
  }
  recent.push(now);
  store.set(key, recent);
  return true;
}
