/**
 * Limitador de requisições em memória (janela deslizante).
 * Serve para proteger a cota gratuita da Groq contra uso excessivo ou abusivo.
 */
export interface RateLimiter {
  check(key: string): { ok: true } | { ok: false; retryAfterSec: number };
}

export function createRateLimiter(options: {
  max: number;
  windowMs: number;
  now?: () => number;
}): RateLimiter {
  const { max, windowMs } = options;
  const now = options.now ?? Date.now;
  const hits = new Map<string, number[]>();
  let lastCleanup = now();

  function cleanup(current: number) {
    if (current - lastCleanup < windowMs) {
      return;
    }
    lastCleanup = current;
    for (const [key, list] of hits) {
      const recent = list.filter((t) => current - t < windowMs);
      if (recent.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, recent);
      }
    }
  }

  return {
    check(key: string) {
      const current = now();
      cleanup(current);

      const recent = (hits.get(key) ?? []).filter((t) => current - t < windowMs);
      if (recent.length >= max) {
        const oldest = recent[0];
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (current - oldest)) / 1000));
        hits.set(key, recent);
        return { ok: false, retryAfterSec };
      }

      recent.push(current);
      hits.set(key, recent);
      return { ok: true };
    },
  };
}
