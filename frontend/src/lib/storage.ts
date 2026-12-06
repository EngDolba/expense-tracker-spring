/**
 * localStorage as JSON that never throws: private windows and blocked site
 * data fall back to the default, and a failed write keeps the in-memory value.
 */
export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The value still holds for this visit.
  }
}
