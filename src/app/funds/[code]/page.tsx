import Link from "next/link";
import type { FundMeta } from "@/lib/types";
import { getFundProfile } from "@/lib/data/mfapiProvider";
import { scoreFund } from "@/lib/analysis/fundScore";
import { DEMO_FUND_TEMPLATES, FUND_RISK_BY_CATEGORY } from "@/lib/data/fundUniverse";
import ScoreBadge from "@/components/ScoreBadge";
import StatCard from "@/components/StatCard";
import WatchlistButton from "@/components/WatchlistButton";
import Disclaimer from "@/components/Disclaimer";
import NavChart from "@/components/NavChart";
import { formatPct } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return { title: `Fund ${code} — WallStreet` };
}

function resolveFundMeta(code: string): FundMeta {
  const demo = DEMO_FUND_TEMPLATES.find((t) => t.schemeCode === code);
  if (demo) return { schemeCode: code, name: demo.name, category: demo.category, riskLevel: FUND_RISK_BY_CATEGORY[demo.category] };
  return { schemeCode: code, name: `Scheme ${code}`, category: "Flexi Cap", riskLevel: "High" };
}

export default async function FundDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const seedMeta = resolveFundMeta(code);
  const profile = await getFundProfile(seedMeta);
  const score = scoreFund(profile.returns);
  const { meta, returns } = profile;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/funds" className="hover:underline">
              Mutual Fund Screener
            </Link>
            <span>/</span>
            <span>{meta.schemeCode}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold">{meta.name}</h1>
          <p className="text-slate-500 dark:text-slate-400">
            {meta.category} · {meta.riskLevel} risk
            {profile.source === "demo" && (
              <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                Demo data
              </span>
            )}
          </p>
        </div>
        <WatchlistButton kind="fund" id={meta.schemeCode} name={meta.name} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Latest NAV" value={`₹${profile.latestNav.toFixed(2)}`} />
        <StatCard label="1Y CAGR" value={formatPct(returns.cagr1y)} tone={returns.cagr1y != null ? (returns.cagr1y >= 0 ? "positive" : "negative") : "neutral"} />
        <StatCard label="3Y CAGR" value={formatPct(returns.cagr3y)} tone={returns.cagr3y != null ? (returns.cagr3y >= 0 ? "positive" : "negative") : "neutral"} />
        <StatCard label="5Y CAGR" value={formatPct(returns.cagr5y)} tone={returns.cagr5y != null ? (returns.cagr5y >= 0 ? "positive" : "negative") : "neutral"} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Annualized Volatility" value={formatPct(returns.volatilityPct)} hint="Standard deviation of daily returns, annualized" />
        <StatCard label="Max Drawdown" value={formatPct(returns.maxDrawdownPct)} hint="Largest peak-to-trough NAV decline on record" tone="negative" />
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Fund Score</div>
          <div className="mt-1">
            <ScoreBadge score={score.score} label={score.label} size="lg" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-semibold">NAV History</h2>
        <NavChart navHistory={profile.navHistory} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-semibold">Score Breakdown</h2>
        <ul className="space-y-2">
          {score.signals.map((s) => (
            <li key={s.key} className="flex gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span
                className={
                  "h-fit rounded-full px-2 py-0.5 text-xs font-medium capitalize " +
                  (s.status === "bullish"
                    ? "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40"
                    : s.status === "bearish"
                    ? "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40"
                    : "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800")
                }
              >
                {s.status}
              </span>
              <div>
                <div className="text-sm font-medium">{s.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{s.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Disclaimer />
    </div>
  );
}
