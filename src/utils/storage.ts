/**
 * Safe storage wrapper for sandboxed iframe / restricted preview environments
 * where localStorage may throw SecurityError or be unavailable.
 */
const memoryFallback = new Map<string, string>();

export function safeGetStorage(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback to in-memory map in restricted sandboxes
  }
  return memoryFallback.get(key) ?? null;
}

export function safeSetStorage(key: string, value: string): void {
  memoryFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or SecurityError silently
  }
}

export function safeRemoveStorage(key: string): void {
  memoryFallback.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore errors silently
  }
}
