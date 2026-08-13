import { notFound } from "next/navigation";
import Link from "next/link";
import { getStockMeta } from "@/lib/data/stockUniverse";
import { analyzeStock } from "@/lib/analysis/stockAnalysis";
import ScoreBadge from "@/components/ScoreBadge";
import StatCard from "@/components/StatCard";
import WatchlistButton from "@/components/WatchlistButton";
import Disclaimer from "@/components/Disclaimer";
import CandlestickChart from "@/components/CandlestickChart";
import { formatCr, formatPct } from "@/lib/format";
import clsx from "clsx";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  return { title: `${symbol.toUpperCase()} — WallStreet` };
}

function biasColor(bias: "bullish" | "bearish" | "neutral") {
  return bias === "bullish"
    ? "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40"
    : bias === "bearish"
    ? "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40"
    : "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800";
}

export default async function StockDetailPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const meta = getStockMeta(symbol);
  if (!meta) notFound();

  const analysis = await analyzeStock(meta);
  const { profile, indicators, patterns, technical, fundamental, composite } = analysis;
  const f = profile.fundamentals;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/stocks" className="hover:underline">
              Stock Screener
            </Link>
            <span>/</span>
            <span>{meta.symbol}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold">{meta.name}</h1>
          <p className="text-slate-500 dark:text-slate-400">
            {meta.symbol} · {meta.sector} · {meta.marketCapTier}
            {profile.source === "demo" && <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">Demo data</span>}
          </p>
        </div>
        <WatchlistButton kind="stock" id={meta.symbol} name={meta.name} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Price" value={`₹${profile.quote.price.toFixed(2)}`} />
        <StatCard
          label="Day Change"
          value={`${profile.quote.change >= 0 ? "+" : ""}${profile.quote.change.toFixed(2)} (${formatPct(profile.quote.changePct)})`}
          tone={profile.quote.changePct >= 0 ? "positive" : "negative"}
        />
        <StatCard label="52W High / Low" value={`₹${f.fiftyTwoWeekHigh?.toFixed(0) ?? "—"} / ₹${f.fiftyTwoWeekLow?.toFixed(0) ?? "—"}`} />
        <StatCard label="Market Cap" value={formatCr(f.marketCapCr)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Composite Score</div>
          <div className="mt-2">
            <ScoreBadge score={composite.score} label={composite.label} size="lg" />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Technical Score</div>
          <div className="mt-2">
            <ScoreBadge score={technical.score} label={technical.label} size="lg" />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Fundamental Score</div>
          <div className="mt-2">
            <ScoreBadge score={fundamental.score} label={fundamental.label} size="lg" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-semibold">Price Chart (1Y, daily)</h2>
        <CandlestickChart candles={profile.candles} indicators={indicators} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-lg font-semibold">Technical Signals</h2>
          <ul className="space-y-2">
            {technical.signals.map((s) => (
              <li key={s.key} className="flex gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                <span className={clsx("h-fit rounded-full px-2 py-0.5 text-xs font-medium capitalize", biasColor(s.status))}>{s.status}</span>
                <div>
                  <div className="text-sm font-medium">{s.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{s.detail}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-lg font-semibold">Fundamental Signals</h2>
          <ul className="space-y-2">
            {fundamental.signals.map((s) => (
              <li key={s.key} className="flex gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                <span className={clsx("h-fit rounded-full px-2 py-0.5 text-xs font-medium capitalize", biasColor(s.status))}>{s.status}</span>
                <div>
                  <div className="text-sm font-medium">{s.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{s.detail}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="P/E Ratio" value={f.peRatio?.toFixed(1) ?? "—"} />
        <StatCard label="P/B Ratio" value={f.pbRatio?.toFixed(1) ?? "—"} />
        <StatCard label="ROE" value={formatPct(f.roe)} />
        <StatCard label="Debt/Equity" value={f.debtToEquity?.toFixed(2) ?? "—"} />
        <StatCard label="EPS Growth (YoY)" value={formatPct(f.epsGrowthYoY)} tone={f.epsGrowthYoY != null ? (f.epsGrowthYoY >= 0 ? "positive" : "negative") : "neutral"} />
        <StatCard label="Revenue Growth (YoY)" value={formatPct(f.revenueGrowthYoY)} tone={f.revenueGrowthYoY != null ? (f.revenueGrowthYoY >= 0 ? "positive" : "negative") : "neutral"} />
        <StatCard label="Profit Margin" value={formatPct(f.profitMarginPct)} />
        <StatCard label="Dividend Yield" value={formatPct(f.dividendYieldPct)} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Candlestick Patterns Detected</h2>
          <Link href="/learn/candlesticks" className="text-sm text-emerald-700 hover:underline dark:text-emerald-400">
            Learn how to read these →
          </Link>
        </div>
        {patterns.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No recognizable candlestick patterns in the recent history.</p>
        ) : (
          <ul className="space-y-2">
            {patterns.slice(0, 12).map((p, i) => (
              <li key={`${p.patternId}-${p.index}-${i}`} className="flex flex-wrap items-start gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                <span className={clsx("h-fit rounded-full px-2 py-0.5 text-xs font-medium capitalize", biasColor(p.bias))}>{p.bias}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">
                    <Link href={`/learn/candlesticks#${p.patternId}`} className="hover:underline">
                      {p.patternName}
                    </Link>{" "}
                    <span className="font-normal text-slate-400">· {p.time}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{p.explanation}</div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {p.reliability} reliability
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Disclaimer />
    </div>
  );
}
