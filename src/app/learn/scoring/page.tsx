import Link from "next/link";

export const metadata = { title: "How Scoring Works — WallStreet" };

export default function ScoringPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          <Link href="/learn" className="hover:underline">
            Learn
          </Link>{" "}
          / How the Scores Work
        </div>
        <h1 className="mt-1 text-2xl font-bold">How the Scores Work</h1>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          Every score in this app is a transparent, rule-based formula — not a machine-learning black box and not a licensed advisor&apos;s
          opinion. That means you can (and should) disagree with it. Here&apos;s exactly how each one is computed, so you can decide how much
          weight to give it.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Technical Score (0-100)</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Built from five weighted components, each contributing points toward a 100-point total:</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li><strong>Trend (30 pts)</strong> — whether price sits above its 20/50-day averages, and whether the 50-day average is above the 200-day average (a &quot;golden cross&quot; regime).</li>
          <li><strong>Momentum / RSI-14 (25 pts)</strong> — full points for RSI between 50-70 (healthy bullish momentum, not yet overbought); partial credit elsewhere.</li>
          <li><strong>MACD crossover (20 pts)</strong> — full points when the MACD line sits above its signal line.</li>
          <li><strong>Volume confirmation (15 pts)</strong> — rewards price gains that come with above-average volume (a stronger, more durable signal than a move on thin volume).</li>
          <li><strong>Bollinger Band position (10 pts)</strong> — rewards price sitting in the healthy middle-to-lower-middle zone of its recent volatility range rather than pinned at an extreme.</li>
        </ul>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Recent candlestick patterns (last 5 sessions) are shown alongside the score as context but aren&apos;t separately point-weighted, since they&apos;re already a lens on the same price action.</p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Fundamental Score (0-100)</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Weighted toward durable quality and growth over raw cheapness — suited to mid/long-term holding rather than deep-value bargain hunting:</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li><strong>Return on Equity (25 pts)</strong> — full points for ROE ≥ 20%, the clearest single marker of a high-quality, capital-efficient business.</li>
          <li><strong>Growth: revenue &amp; EPS YoY (25 pts)</strong> — full points for average growth ≥ 20%.</li>
          <li><strong>Valuation / P/E (20 pts)</strong> — best score for P/E under 30 (reasonable), penalized heavily above 50 (expensive relative to earnings).</li>
          <li><strong>Profit Margin (15 pts)</strong> — full points for net margin ≥ 15%.</li>
          <li><strong>Debt-to-Equity (15 pts)</strong> — full points for D/E under 0.3 (low leverage, low financial risk).</li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Composite Score (0-100)</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">composite = 0.45 × technical + 0.55 × fundamental</code>. Fundamentals are weighted slightly
          higher because this app is built around mid/long-term investing, not short-term trading — technicals mainly help with entry timing
          and confirming momentum on top of a fundamentally sound pick, rather than driving the decision on their own.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Mutual Fund Score (0-100)</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Rewards consistent long-run compounding with contained drawdowns over funds that spike on a short window:</p>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li><strong>3-Year CAGR (35 pts)</strong> — full points at ≥ 18% annualized.</li>
          <li><strong>5-Year CAGR (25 pts)</strong> — full points at ≥ 15% annualized; the best single indicator of long-run consistency.</li>
          <li><strong>Consistency, 1Y vs 3Y (20 pts)</strong> — rewards recent performance that&apos;s in line with the longer-run trend, rather than a single spiky year.</li>
          <li><strong>Max Drawdown (20 pts)</strong> — full points for a largest peak-to-trough NAV decline under 15%.</li>
        </ul>
      </section>

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <h2 className="font-semibold">What these scores don&apos;t capture</h2>
        <p className="mt-1">
          Management quality, competitive moats, corporate governance red flags, sector cyclicality, macro/regulatory risk, and
          company-specific news are not in these formulas — they require judgment a rule-based score can&apos;t replace. Use these scores to
          narrow a large universe down to a shortlist worth researching properly, not as a final verdict.
        </p>
      </section>
    </div>
  );
}
