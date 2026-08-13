"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { FundAnalysis, FundCategory } from "@/lib/types";
import { formatPct } from "@/lib/format";
import ScoreBadge from "@/components/ScoreBadge";

type SortKey = "score" | "cagr3y" | "cagr5y" | "volatility" | "name";

const CATEGORIES: FundCategory[] = ["Large Cap", "Flexi Cap", "Mid Cap", "Small Cap", "ELSS", "Index Fund", "Hybrid", "Debt"];

export default function FundScreenerClient({ analyses }: { analyses: FundAnalysis[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<FundCategory | "All">("All");
  const [risk, setRisk] = useState<"All" | "Low" | "Moderate" | "High" | "Very High">("All");
  const [sortKey, setSortKey] = useState<SortKey>("score");

  const filtered = useMemo(() => {
    let list = analyses;
    if (category !== "All") list = list.filter((a) => a.profile.meta.category === category);
    if (risk !== "All") list = list.filter((a) => a.profile.meta.riskLevel === risk);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((a) => a.profile.meta.name.toLowerCase().includes(q));
    }
    const sorted = [...list].sort((a, b) => {
      switch (sortKey) {
        case "cagr3y":
          return (b.profile.returns.cagr3y ?? -Infinity) - (a.profile.returns.cagr3y ?? -Infinity);
        case "cagr5y":
          return (b.profile.returns.cagr5y ?? -Infinity) - (a.profile.returns.cagr5y ?? -Infinity);
        case "volatility":
          return (a.profile.returns.volatilityPct ?? Infinity) - (b.profile.returns.volatilityPct ?? Infinity);
        case "name":
          return a.profile.meta.name.localeCompare(b.profile.meta.name);
        default:
          return b.score.score - a.score.score;
      }
    });
    return sorted;
  }, [analyses, category, risk, search, sortKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Search</label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Fund name..."
            className="mt-1 w-56 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FundCategory | "All")}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Risk level</label>
          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value as typeof risk)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="All">Any</option>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
            <option value="Very High">Very High</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Sort by</label>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="score">Fund score</option>
            <option value="cagr3y">3Y CAGR</option>
            <option value="cagr5y">5Y CAGR</option>
            <option value="volatility">Lowest volatility</option>
            <option value="name">Name</option>
          </select>
        </div>
        <div className="ml-auto text-sm text-slate-500 dark:text-slate-400">
          {filtered.length} of {analyses.length} funds
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Fund</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">1Y CAGR</th>
              <th className="px-4 py-3">3Y CAGR</th>
              <th className="px-4 py-3">5Y CAGR</th>
              <th className="px-4 py-3">Volatility</th>
              <th className="px-4 py-3">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((a) => (
              <tr key={a.profile.meta.schemeCode} className="bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-slate-900">
                <td className="px-4 py-3">
                  <Link href={`/funds/${a.profile.meta.schemeCode}`} className="font-medium text-slate-900 hover:underline dark:text-slate-100">
                    {a.profile.meta.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{a.profile.meta.category}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{a.profile.meta.riskLevel}</td>
                <td className="px-4 py-3">{formatPct(a.profile.returns.cagr1y)}</td>
                <td className="px-4 py-3 font-medium">{formatPct(a.profile.returns.cagr3y)}</td>
                <td className="px-4 py-3">{formatPct(a.profile.returns.cagr5y)}</td>
                <td className="px-4 py-3">{formatPct(a.profile.returns.volatilityPct)}</td>
                <td className="px-4 py-3">
                  <ScoreBadge score={a.score.score} label={a.score.label} size="sm" />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                  No funds match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
