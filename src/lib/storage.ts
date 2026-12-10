// Tiny localStorage wrapper that never throws (private mode, quota, etc).
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`metro:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    if (value === null || value === undefined) localStorage.removeItem(`metro:${key}`);
    else localStorage.setItem(`metro:${key}`, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
