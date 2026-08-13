"use client";

import { useSyncExternalStore } from "react";
import { isInWatchlist, subscribeWatchlist, toggleWatchlist } from "@/lib/watchlist";
import clsx from "clsx";

export default function WatchlistButton({ kind, id, name }: { kind: "stock" | "fund"; id: string; name: string }) {
  const active = useSyncExternalStore(subscribeWatchlist, () => isInWatchlist(kind, id), () => false);

  return (
    <button
      onClick={() => toggleWatchlist({ kind, id, name })}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-300"
          : "border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      )}
    >
      <svg viewBox="0 0 20 20" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} className="h-4 w-4">
        <path d="M10 2.5l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.5l-4.7 2.45.9-5.23-3.8-3.7 5.25-.76L10 2.5z" strokeLinejoin="round" />
      </svg>
      {active ? "In Watchlist" : "Add to Watchlist"}
    </button>
  );
}
