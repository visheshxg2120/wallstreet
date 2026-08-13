import Link from "next/link";

export const metadata = { title: "Learn — WallStreet" };

const CARDS = [
  {
    href: "/learn/candlesticks",
    title: "Candlestick Pattern Encyclopedia",
    desc: "21 patterns explained in plain English — what each one means and how it's used — matched exactly to the live pattern-spotter on every stock's chart.",
  },
  {
    href: "/learn/scoring",
    title: "How the Scores Work",
    desc: "The exact rule-based formulas behind every technical, fundamental, and mutual fund score in this app — no black boxes.",
  },
  {
    href: "/learn/glossary",
    title: "Glossary",
    desc: "Quick definitions for every fundamental, technical, and mutual-fund term used across the app.",
  },
];

const BASICS = [
  {
    title: "Stocks vs. Mutual Funds",
    body: "A stock is direct ownership in one company — full upside, full downside, and it's on you to research and diversify. A mutual fund pools money from many investors into a basket of holdings managed by a professional fund manager (or, for an index fund, simply tracks an index automatically). Funds trade single-company risk for diversification and a small annual fee (the expense ratio).",
  },
  {
    title: "Technical vs. Fundamental Analysis",
    body: "Fundamental analysis asks 'is this a good business at a fair price?' — looking at earnings, growth, debt, and profitability. Technical analysis asks 'what is the price action telling us about supply and demand right now?' — using charts, trends, and indicators. Long-term investors typically lean on fundamentals to pick what to own, and technicals to help time entries or spot changing momentum.",
  },
  {
    title: "SIP vs. Lumpsum",
    body: "A SIP (Systematic Investment Plan) invests a fixed amount at regular intervals — it averages your purchase price over time and removes the stress of trying to time the market, which is why it's the default recommendation for most people investing from salary income. A lumpsum invests everything at once — fine when you already have a large sum and a long horizon, though staggering entry over a few months can reduce the risk of investing right before a downturn.",
  },
  {
    title: "Why Risk Profile & Horizon Matter",
    body: "The same ₹10,000/month makes sense as an all-equity SIP for a 25-year-old investing for retirement, and as a mostly-debt allocation for someone who needs the money for a house down payment in 18 months. Risk tolerance (how much volatility you can stomach) and horizon (how soon you need the money) should drive your asset allocation more than any single stock pick.",
  },
];

export default function LearnPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Learn</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Understanding *why* a signal fires matters more than the signal itself. Start here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-semibold text-emerald-700 dark:text-emerald-400">{c.title}</h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{c.desc}</p>
          </Link>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold">Investing Basics</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {BASICS.map((b) => (
            <div key={b.title} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-medium">{b.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
