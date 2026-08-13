"use client";

import { useState } from "react";
import Link from "next/link";
import type { FundPickCandidate, InvestmentFrequency, InvestmentHorizon, RiskProfile, StockPickCandidate, StrategyPlan } from "@/lib/types";
import { buildStrategy } from "@/lib/strategy/portfolioBuilder";
import { formatINR, formatPct } from "@/lib/format";

const FREQUENCIES: InvestmentFrequency[] = ["Monthly (SIP)", "Weekly (SIP)", "One-time (Lumpsum)"];
const RISK_PROFILES: RiskProfile[] = ["Conservative", "Moderate", "Aggressive"];
const HORIZONS: InvestmentHorizon[] = ["Short (< 2 yrs)", "Medium (2-5 yrs)", "Long (5+ yrs)"];

const RISK_HELP: Record<RiskProfile, string> = {
  Conservative: "Prioritize capital protection; comfortable with modest returns for lower volatility.",
  Moderate: "Balanced approach; comfortable with market ups and downs for steadier long-run growth.",
  Aggressive: "Comfortable with sharp swings and drawdowns in pursuit of higher long-run growth.",
};

export default function StrategyForm({ stocks, funds }: { stocks: StockPickCandidate[]; funds: FundPickCandidate[] }) {
  const [amount, setAmount] = useState(25000);
  const [frequency, setFrequency] = useState<InvestmentFrequency>("Monthly (SIP)");
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("Moderate");
  const [horizon, setHorizon] = useState<InvestmentHorizon>("Long (5+ yrs)");
  const [plan, setPlan] = useState<StrategyPlan | null>(null);

  const handleGenerate = () => {
    setPlan(buildStrategy({ amount, frequency, riskProfile, horizon }, stocks, funds));
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-sm font-medium">Investment amount (₹)</label>
          <input
            type="number"
            min={500}
            step={500}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Frequency</label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as InvestmentFrequency)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Risk profile</label>
          <select
            value={riskProfile}
            onChange={(e) => setRiskProfile(e.target.value as RiskProfile)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {RISK_PROFILES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{RISK_HELP[riskProfile]}</p>
        </div>
        <div>
          <label className="block text-sm font-medium">Investment horizon</label>
          <select
            value={horizon}
            onChange={(e) => setHorizon(e.target.value as InvestmentHorizon)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {HORIZONS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <button onClick={handleGenerate} className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
            Generate strategy
          </button>
        </div>
      </div>

      {plan && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold">Suggested Allocation</h2>
            <div className="mt-3 space-y-2">
              {plan.allocation
                .filter((a) => a.percent > 0)
                .map((a) => (
                  <div key={a.bucket}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{a.bucket}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {a.percent}% · {formatINR(a.amount, { decimals: 0 })}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-emerald-600" style={{ width: `${a.percent}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.rationale}</p>
                  </div>
                ))}
            </div>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Suggested rebalance frequency: <span className="font-medium">{plan.rebalanceFrequency}</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold">Specific Picks</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Instrument</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Weight</th>
                    <th className="px-3 py-2">Amount</th>
                    <th className="px-3 py-2">Why</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {plan.picks.map((p) => (
                    <tr key={`${p.kind}-${p.symbolOrCode}`}>
                      <td className="px-3 py-2 font-medium">
                        <Link href={p.kind === "stock" ? `/stocks/${p.symbolOrCode}` : `/funds/${p.symbolOrCode}`} className="hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2 capitalize text-slate-500 dark:text-slate-400">{p.kind}</td>
                      <td className="px-3 py-2">{formatPct(p.weightPct)}</td>
                      <td className="px-3 py-2">{formatINR(p.amount, { decimals: 0 })}</td>
                      <td className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{p.rationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold">Notes</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-400">
              {plan.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
