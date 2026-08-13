"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Sector, StockAnalysis } from "@/lib/types";
import { formatPct } from "@/lib/format";
import ScoreBadge from "@/components/ScoreBadge";
import clsx from "clsx";

type SortKey = "composite" | "technical" | "fundamental" | "changePct" | "name";

export default function StockScreenerClient({ analyses }: { analyses: StockAnalysis[] }) {
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState<Sector | "All">("All");
  const [tier, setTier] = useState<"All" | "Large Cap" | "Mid Cap" | "Small Cap">("All");
  const [minScore, setMinScore] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("composite");

  const sectors = useMemo(() => {
    const set = new Set<Sector>();
    analyses.forEach((a) => set.add(a.profile.meta.sector));
    return Array.from(set).sort();
  }, [analyses]);

  const filtered = useMemo(() => {
    let list = analyses.filter((a) => a.composite.score >= minScore);
    if (sector !== "All") list = list.filter((a) => a.profile.meta.sector === sector);
    if (tier !== "All") list = list.filter((a) => a.profile.meta.marketCapTier === tier);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((a) => a.profile.meta.symbol.toLowerCase().includes(q) || a.profile.meta.name.toLowerCase().includes(q));
    }
    const sorted = [...list].sort((a, b) => {
      switch (sortKey) {
        case "technical":
          return b.technical.score - a.technical.score;
        case "fundamental":
          return b.fundamental.score - a.fundamental.score;
        case "changePct":
          return b.profile.quote.changePct - a.profile.quote.changePct;
        case "name":
          return a.profile.meta.name.localeCompare(b.profile.meta.name);
        default:
          return b.composite.score - a.composite.score;
      }
    });
    return sorted;
  }, [analyses, sector, tier, minScore, search, sortKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Search</label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Symbol or name..."
            className="mt-1 w-48 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Sector</label>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value as Sector | "All")}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All sectors</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Market cap</label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as typeof tier)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All tiers</option>
            <option value="Large Cap">Large Cap</option>
            <option value="Mid Cap">Mid Cap</option>
            <option value="Small Cap">Small Cap</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Min. composite score: {minScore}</label>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="mt-2 w-40"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Sort by</label>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="composite">Composite score</option>
            <option value="technical">Technical score</option>
            <option value="fundamental">Fundamental score</option>
            <option value="changePct">Day change %</option>
            <option value="name">Name</option>
          </select>
        </div>
        <div className="ml-auto text-sm text-slate-500 dark:text-slate-400">{filtered.length} of {analyses.length} stocks</div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Sector</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Day %</th>
              <th className="px-4 py-3">Technical</th>
              <th className="px-4 py-3">Fundamental</th>
              <th className="px-4 py-3">Composite</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((a) => (
              <tr key={a.profile.meta.symbol} className="bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-slate-900">
                <td className="px-4 py-3">
                  <Link href={`/stocks/${a.profile.meta.symbol}`} className="font-medium text-slate-900 hover:underline dark:text-slate-100">
                    {a.profile.meta.name}
                  </Link>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {a.profile.meta.symbol} · {a.profile.meta.marketCapTier}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{a.profile.meta.sector}</td>
                <td className="px-4 py-3 font-medium">₹{a.profile.quote.price.toFixed(2)}</td>
                <td className={clsx("px-4 py-3 font-medium", a.profile.quote.changePct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
                  {formatPct(a.profile.quote.changePct)}
                </td>
                <td className="px-4 py-3">
                  <ScoreBadge score={a.technical.score} label={a.technical.label} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <ScoreBadge score={a.fundamental.score} label={a.fundamental.label} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <ScoreBadge score={a.composite.score} label={a.composite.label} size="sm" />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                  No stocks match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
