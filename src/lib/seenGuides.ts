import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'kochot_seen_guides_v1';

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function readSeenGuides(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markGuideSeen(guideId: string) {
  if (typeof window === 'undefined') return;
  try {
    const seen = readSeenGuides();
    if (!seen.includes(guideId)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen, guideId]));
      emitChange();
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function useIsGuideSeen(guideId: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => readSeenGuides().includes(guideId),
    () => true
  );
}
