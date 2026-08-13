import Link from "next/link";
import { CANDLESTICK_PATTERNS } from "@/content/candlestickPatterns";
import clsx from "clsx";

export const metadata = { title: "Candlestick Patterns — WallStreet" };

function biasStyle(bias: string) {
  return bias === "bullish"
    ? "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40"
    : bias === "bearish"
    ? "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/40"
    : "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800";
}

export default function CandlesticksPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          <Link href="/learn" className="hover:underline">
            Learn
          </Link>{" "}
          / Candlestick Patterns
        </div>
        <h1 className="mt-1 text-2xl font-bold">Candlestick Pattern Encyclopedia</h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          A candlestick shows four numbers for one trading session: <strong>open</strong>, <strong>high</strong>, <strong>low</strong>, and{" "}
          <strong>close</strong>. The thick part (the &quot;body&quot;) spans open to close — green/hollow when close is above open (buyers won
          the session), red/filled when close is below open (sellers won). The thin lines above and below (the &quot;wicks&quot; or
          &quot;shadows&quot;) show the full high-low range. Patterns form from how one or more of these candles line up, and hint at shifting
          buyer/seller psychology. Every pattern below is exactly what the live pattern-spotter on each stock&apos;s chart page detects —
          same definitions, same names.
        </p>
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          No candlestick pattern is a guarantee. Treat these as probability shifts worth paying attention to, always in the context of the
          broader trend, volume, and support/resistance — never as standalone buy/sell triggers.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {CANDLESTICK_PATTERNS.map((p) => (
          <div key={p.id} id={p.id} className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{p.name}</h2>
              <div className="flex gap-1.5">
                <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium capitalize", biasStyle(p.bias))}>{p.bias}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {p.reliability} reliability
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">{p.summary}</p>
            <div className="mt-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">What it means</div>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{p.whatItMeans}</p>
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">How to use it</div>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{p.howToTrade}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
