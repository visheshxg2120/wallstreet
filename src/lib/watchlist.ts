"use client";

export interface WatchlistItem {
  kind: "stock" | "fund";
  id: string; // symbol or schemeCode
  name: string;
  addedAt: number;
}

const KEY = "wallstreet.watchlist.v1";
const CHANGE_EVENT = "wallstreet:watchlist-changed";

// Cached so getWatchlist() returns a referentially stable array when nothing
// changed — required for useSyncExternalStore, which treats a new snapshot
// reference on every call as "external state changed" and would otherwise
// re-render in a loop.
let cache: WatchlistItem[] | null = null;

function readFromStorage(): WatchlistItem[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as WatchlistItem[]) : [];
  } catch {
    return [];
  }
}

export function subscribeWatchlist(callback: () => void): () => void {
  const invalidate = () => {
    cache = null;
    callback();
  };
  window.addEventListener(CHANGE_EVENT, invalidate);
  window.addEventListener("storage", invalidate);
  return () => {
    window.removeEventListener(CHANGE_EVENT, invalidate);
    window.removeEventListener("storage", invalidate);
  };
}

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  if (cache === null) cache = readFromStorage();
  return cache;
}

export function getServerWatchlist(): WatchlistItem[] {
  return [];
}

function save(items: WatchlistItem[]) {
  cache = items;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function isInWatchlist(kind: "stock" | "fund", id: string): boolean {
  return getWatchlist().some((i) => i.kind === kind && i.id === id);
}

export function toggleWatchlist(item: Omit<WatchlistItem, "addedAt">): boolean {
  const items = getWatchlist();
  const idx = items.findIndex((i) => i.kind === item.kind && i.id === item.id);
  if (idx >= 0) {
    save(items.filter((_, i) => i !== idx));
    return false;
  }
  save([...items, { ...item, addedAt: Date.now() }]);
  return true;
}

export function removeFromWatchlist(kind: "stock" | "fund", id: string) {
  save(getWatchlist().filter((i) => !(i.kind === kind && i.id === id)));
}
