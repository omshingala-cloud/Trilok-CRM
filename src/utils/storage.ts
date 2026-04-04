/**
 * Retrieves and JSON-parses a value from localStorage, returning a fallback on error or absence.
 */
export const lsGet = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

/**
 * JSON-serializes a value and stores it in localStorage, silently ignoring errors.
 */
export const lsSet = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* quota exceeded or private browsing */ }
};
