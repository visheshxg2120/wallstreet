import Link from "next/link";
import { getAllStockAnalyses, getAllFundAnalyses } from "@/lib/screener";
import ScoreBadge from "@/components/ScoreBadge";
import Disclaimer from "@/components/Disclaimer";
import { formatPct } from "@/lib/format";

export default async function DashboardPage() {
  const [stocks, funds] = await Promise.all([getAllStockAnalyses(), getAllFundAnalyses()]);
  const topStocks = [...stocks].sort((a, b) => b.composite.score - a.composite.score).slice(0, 6);
  const topFunds = [...funds].sort((a, b) => b.score.score - a.score.score).slice(0, 6);
  const isDemo = stocks.some((s) => s.profile.source === "demo") || funds.some((f) => f.profile.source === "demo");

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-8 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:to-slate-950">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Your Indian markets co-pilot</h1>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
          Screen NSE stocks and mutual funds with transparent technical + fundamental scoring, learn candlestick patterns on real charts,
          and turn a risk profile into a concrete strategy — all in one place.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/stocks" className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
            Screen Stocks
          </Link>
          <Link href="/funds" className="rounded-lg border border-emerald-600 px-5 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30">
            Screen Mutual Funds
          </Link>
          <Link href="/portfolio" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Build a Strategy
          </Link>
        </div>
      </section>

      {isDemo && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Showing demo data — live market data hosts (Yahoo Finance / mfapi.in) aren&apos;t reachable from this environment. Run WallStreet
          on a machine with normal internet access for live prices, fundamentals, and fund NAVs.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Top-Scored Stocks</h2>
            <Link href="/stocks" className="text-sm text-emerald-700 hover:underline dark:text-emerald-400">
              View all →
            </Link>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {topStocks.map((s) => (
              <li key={s.profile.meta.symbol} className="flex items-center justify-between py-2.5">
                <div>
                  <Link href={`/stocks/${s.profile.meta.symbol}`} className="font-medium hover:underline">
                    {s.profile.meta.name}
                  </Link>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {s.profile.meta.symbol} · ₹{s.profile.quote.price.toFixed(2)} ({formatPct(s.profile.quote.changePct)})
                  </div>
                </div>
                <ScoreBadge score={s.composite.score} label={s.composite.label} size="sm" />
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Top-Scored Mutual Funds</h2>
            <Link href="/funds" className="text-sm text-emerald-700 hover:underline dark:text-emerald-400">
              View all →
            </Link>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {topFunds.map((f) => (
              <li key={f.profile.meta.schemeCode} className="flex items-center justify-between py-2.5">
                <div>
                  <Link href={`/funds/${f.profile.meta.schemeCode}`} className="font-medium hover:underline">
                    {f.profile.meta.name}
                  </Link>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {f.profile.meta.category} · 3Y CAGR {formatPct(f.profile.returns.cagr3y)}
                  </div>
                </div>
                <ScoreBadge score={f.score.score} label={f.score.label} size="sm" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/learn/candlesticks" className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">📈 Learn Candlesticks</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">21 patterns explained, matched to the live pattern-spotter on every chart.</p>
        </Link>
        <Link href="/learn/scoring" className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">🧮 How Scoring Works</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">The exact formulas behind every score — fully transparent.</p>
        </Link>
        <Link href="/watchlist" className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">⭐ Your Watchlist</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Stocks and funds you&apos;re tracking, saved locally in your browser.</p>
        </Link>
      </div>

      <Disclaimer />
    </div>
  );
}
