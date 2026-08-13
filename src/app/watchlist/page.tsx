"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getServerWatchlist, getWatchlist, removeFromWatchlist, subscribeWatchlist } from "@/lib/watchlist";
import ScoreBadge from "@/components/ScoreBadge";
import Disclaimer from "@/components/Disclaimer";
import { formatPct } from "@/lib/format";

interface EnrichedStock {
  kind: "stock";
  id: string;
  name: string;
  price: number;
  changePct: number;
  score: number;
  scoreLabel: "Strong" | "Good" | "Neutral" | "Weak" | "Poor";
}
interface EnrichedFund {
  kind: "fund";
  id: string;
  name: string;
  latestNav: number;
  cagr3y: number | null;
  score: number;
  scoreLabel: "Strong" | "Good" | "Neutral" | "Weak" | "Poor";
}
type Enriched = EnrichedStock | EnrichedFund;

export default function WatchlistPage() {
  const items = useSyncExternalStore(subscribeWatchlist, getWatchlist, getServerWatchlist);
  const [enriched, setEnriched] = useState<Record<string, Enriched | null>>({});
  const loading = items.some((item) => enriched[item.id] === undefined);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      items.map(async (item) => {
        try {
          const res = await fetch(item.kind === "stock" ? `/api/stocks/${item.id}` : `/api/funds/${item.id}`);
          if (!res.ok) return [item.id, null] as const;
          const data = await res.json();
          if (item.kind === "stock") {
            return [
              item.id,
              { kind: "stock", id: item.id, name: data.name, price: data.price, changePct: data.changePct, score: data.compositeScore, scoreLabel: data.compositeLabel } as Enriched,
            ] as const;
          }
          return [
            item.id,
            { kind: "fund", id: item.id, name: data.name, latestNav: data.latestNav, cagr3y: data.cagr3y, score: data.score, scoreLabel: data.scoreLabel } as Enriched,
          ] as const;
        } catch {
          return [item.id, null] as const;
        }
      })
    ).then((results) => {
      if (cancelled) return;
      const map: Record<string, Enriched | null> = {};
      for (const [id, value] of results) map[id] = value;
      setEnriched((prev) => ({ ...prev, ...map }));
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Watchlist</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Saved locally in your browser — add stocks or funds from their detail pages.</p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Your watchlist is empty.{" "}
          <Link href="/stocks" className="text-emerald-700 hover:underline dark:text-emerald-400">
            Browse the stock screener
          </Link>{" "}
          or{" "}
          <Link href="/funds" className="text-emerald-700 hover:underline dark:text-emerald-400">
            mutual fund screener
          </Link>{" "}
          to add some.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Price / NAV</th>
                <th className="px-4 py-3">Change / 3Y CAGR</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item) => {
                const data = enriched[item.id];
                return (
                  <tr key={`${item.kind}-${item.id}`} className="bg-white dark:bg-slate-950">
                    <td className="px-4 py-3">
                      <Link href={item.kind === "stock" ? `/stocks/${item.id}` : `/funds/${item.id}`} className="font-medium hover:underline">
                        {data?.name ?? item.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-500 dark:text-slate-400">{item.kind}</td>
                    <td className="px-4 py-3">
                      {loading && !data
                        ? "…"
                        : data?.kind === "stock"
                        ? `₹${data.price.toFixed(2)}`
                        : data?.kind === "fund"
                        ? `₹${data.latestNav.toFixed(2)}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {loading && !data ? "…" : data?.kind === "stock" ? formatPct(data.changePct) : data?.kind === "fund" ? formatPct(data.cagr3y) : "—"}
                    </td>
                    <td className="px-4 py-3">{data ? <ScoreBadge score={data.score} label={data.scoreLabel} size="sm" /> : "…"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => removeFromWatchlist(item.kind, item.id)}
                        className="text-xs text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
