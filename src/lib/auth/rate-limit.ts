const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const PRUNE_THRESHOLD = 1000;

type Entry = { count: number; resetAt: number };

// En mémoire : propre à chaque processus, remis à zéro au redémarrage.
const failures = new Map<string, Entry>();

function prune(now: number) {
  if (failures.size < PRUNE_THRESHOLD) return;
  for (const [key, entry] of failures) {
    if (entry.resetAt <= now) failures.delete(key);
  }
}

export function isRateLimited(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordFailure(key: string): void {
  const now = Date.now();
  prune(now);

  const entry = failures.get(key);
  if (!entry || entry.resetAt <= now) {
    failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearFailures(key: string): void {
  failures.delete(key);
}
