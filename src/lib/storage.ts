import type { AppState } from '@/types';

export const STORAGE_KEY = 'subly:v1';

/** Reads saved state. Returns null if nothing is saved or storage is blocked. */
export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    return parsed.version === 1 && Array.isArray(parsed.subscriptions) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the app keeps working for this visit.
  }
}

/** One-off flags, such as which view the subscriptions page uses. */
export const preferences = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(`subly:${key}`);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(`subly:${key}`, value);
    } catch {
      // See saveState.
    }
  },
};
