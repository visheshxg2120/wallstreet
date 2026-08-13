import type {
  AllocationSlice,
  FundCategory,
  FundPickCandidate,
  PickAllocation,
  StockPickCandidate,
  StrategyInput,
  StrategyPlan,
} from "@/lib/types";

interface BaseAllocation {
  largeCap: number;
  midSmallCap: number;
  mutualFunds: number;
  debt: number;
  gold: number;
}

const BASE_BY_RISK: Record<StrategyInput["riskProfile"], BaseAllocation> = {
  Conservative: { largeCap: 18, midSmallCap: 2, mutualFunds: 35, debt: 40, gold: 5 },
  Moderate: { largeCap: 28, midSmallCap: 14, mutualFunds: 33, debt: 20, gold: 5 },
  Aggressive: { largeCap: 27, midSmallCap: 33, mutualFunds: 30, debt: 5, gold: 5 },
};

// Shorter horizons pull weight out of equities and into debt/liquid,
// regardless of stated risk appetite — capital needed soon shouldn't ride
// out a downturn.
const HORIZON_EQUITY_SHIFT: Record<StrategyInput["horizon"], number> = {
  "Short (< 2 yrs)": 30,
  "Medium (2-5 yrs)": 10,
  "Long (5+ yrs)": 0,
};

const FUND_CATEGORIES_BY_RISK: Record<StrategyInput["riskProfile"], FundCategory[]> = {
  Conservative: ["Debt", "Hybrid", "Index Fund", "Large Cap"],
  Moderate: ["Large Cap", "Flexi Cap", "Index Fund", "ELSS", "Hybrid"],
  Aggressive: ["Flexi Cap", "Mid Cap", "Small Cap", "ELSS"],
};

function computeBaseAllocation(input: StrategyInput): BaseAllocation {
  const base = { ...BASE_BY_RISK[input.riskProfile] };
  const shift = HORIZON_EQUITY_SHIFT[input.horizon];
  if (shift > 0) {
    const equityPool = base.largeCap + base.midSmallCap + base.mutualFunds;
    const factor = Math.max(0, 1 - shift / 100);
    const removed = equityPool * (1 - factor);
    base.largeCap *= factor;
    base.midSmallCap *= factor;
    base.mutualFunds *= factor;
    base.debt += removed;
  }
  // Normalize to exactly 100.
  const total = base.largeCap + base.midSmallCap + base.mutualFunds + base.debt + base.gold;
  const scale = 100 / total;
  base.largeCap *= scale;
  base.midSmallCap *= scale;
  base.mutualFunds *= scale;
  base.debt *= scale;
  base.gold *= scale;
  return base;
}

function pickTopStocks(stocks: StockPickCandidate[], tier: "Large Cap" | "Mid/Small", count: number): StockPickCandidate[] {
  const filtered = tier === "Mid/Small" ? stocks.filter((s) => s.marketCapTier !== "Large Cap") : stocks.filter((s) => s.marketCapTier === tier);
  return [...filtered].sort((a, b) => b.compositeScore - a.compositeScore).slice(0, count);
}

function pickTopFunds(funds: FundPickCandidate[], categories: FundCategory[], count: number): FundPickCandidate[] {
  const filtered = funds.filter((f) => categories.includes(f.category));
  const pool = filtered.length > 0 ? filtered : funds;
  return [...pool].sort((a, b) => b.score - a.score).slice(0, count);
}

function distributeWeights<T>(items: T[], getScore: (item: T) => number, bucketAmount: number): number[] {
  if (items.length === 0) return [];
  const scores = items.map((i) => Math.max(1, getScore(i)));
  const total = scores.reduce((a, b) => a + b, 0);
  return scores.map((s) => (s / total) * bucketAmount);
}

export function buildStrategy(input: StrategyInput, stocks: StockPickCandidate[], funds: FundPickCandidate[]): StrategyPlan {
  const base = computeBaseAllocation(input);
  const amount = input.amount;

  const allocation: AllocationSlice[] = [
    {
      bucket: "Large Cap Stocks",
      percent: Math.round(base.largeCap),
      amount: Math.round((base.largeCap / 100) * amount),
      rationale: "Established, liquid businesses to anchor the portfolio with lower volatility than mid/small caps.",
    },
    {
      bucket: "Mid/Small Cap Stocks",
      percent: Math.round(base.midSmallCap),
      amount: Math.round((base.midSmallCap / 100) * amount),
      rationale: "Higher growth potential in exchange for higher volatility and drawdown risk — sized to your risk profile and horizon.",
    },
    {
      bucket: "Mutual Funds",
      percent: Math.round(base.mutualFunds),
      amount: Math.round((base.mutualFunds / 100) * amount),
      rationale: "Professionally managed diversification that smooths out single-stock risk, chosen from funds with consistent multi-year track records.",
    },
    {
      bucket: "Debt/Liquid",
      percent: Math.round(base.debt),
      amount: Math.round((base.debt / 100) * amount),
      rationale:
        input.horizon === "Short (< 2 yrs)"
          ? "Capital you may need soon shouldn't be exposed to equity swings — kept in low-volatility instruments."
          : "A stability buffer that cushions the portfolio during equity drawdowns and covers near-term liquidity needs.",
    },
    {
      bucket: "Gold/Other",
      percent: Math.round(base.gold),
      amount: Math.round((base.gold / 100) * amount),
      rationale: "A small allocation to gold (e.g. Sovereign Gold Bonds or a Gold ETF) for diversification against equity/currency risk.",
    },
  ];

  const picks: PickAllocation[] = [];

  const largeCapSlice = allocation[0];
  const largeCapPicks = pickTopStocks(stocks, "Large Cap", input.riskProfile === "Aggressive" ? 4 : 5);
  distributeWeights(largeCapPicks, (s) => s.compositeScore, largeCapSlice.amount).forEach((amt, i) => {
    const s = largeCapPicks[i];
    picks.push({
      symbolOrCode: s.symbol,
      name: s.name,
      kind: "stock",
      weightPct: Math.round((amt / amount) * 1000) / 10,
      amount: Math.round(amt),
      rationale: `Composite score ${s.compositeScore}/100 (${s.compositeLabel}) — ${s.sector}, ${s.marketCapTier}.`,
    });
  });

  if (base.midSmallCap > 0.5) {
    const midSlice = allocation[1];
    const midPicks = pickTopStocks(stocks, "Mid/Small", input.riskProfile === "Conservative" ? 2 : 4);
    distributeWeights(midPicks, (s) => s.compositeScore, midSlice.amount).forEach((amt, i) => {
      const s = midPicks[i];
      picks.push({
        symbolOrCode: s.symbol,
        name: s.name,
        kind: "stock",
        weightPct: Math.round((amt / amount) * 1000) / 10,
        amount: Math.round(amt),
        rationale: `Composite score ${s.compositeScore}/100 (${s.compositeLabel}) — ${s.sector}, ${s.marketCapTier}.`,
      });
    });
  }

  const fundSlice = allocation[2];
  const fundCategories = FUND_CATEGORIES_BY_RISK[input.riskProfile];
  const fundPicks = pickTopFunds(funds, fundCategories, 4);
  distributeWeights(fundPicks, (f) => f.score, fundSlice.amount).forEach((amt, i) => {
    const f = fundPicks[i];
    picks.push({
      symbolOrCode: f.schemeCode,
      name: f.name,
      kind: "fund",
      weightPct: Math.round((amt / amount) * 1000) / 10,
      amount: Math.round(amt),
      rationale: `Fund score ${f.score}/100 (${f.scoreLabel}) — ${f.category} category, 3Y CAGR ${f.cagr3y?.toFixed(1) ?? "n/a"}%.`,
    });
  });

  const notes: string[] = [
    input.frequency === "One-time (Lumpsum)"
      ? "Since this is a lumpsum, consider staggering entry over 3-6 months (buying roughly equal chunks monthly) to average your entry price rather than deploying all at once."
      : `Since you're investing via ${input.frequency}, this allocation applies to each contribution — SIPs average your purchase price over time and reduce timing risk.`,
    "Review and rebalance back to these target percentages periodically — drift beyond ~5-10% from target usually warrants a rebalance.",
    "Diversify beyond this list over time; concentrating in ~8-12 stocks plus a few funds is a reasonable starting point, not a ceiling.",
    "Picks are ranked by this app's rule-based composite score, not a guarantee of future performance. Validate each pick's latest fundamentals before investing.",
  ];

  const rebalanceFrequency =
    input.horizon === "Short (< 2 yrs)" ? "Every 3 months" : input.horizon === "Medium (2-5 yrs)" ? "Every 6 months" : "Annually, or after major life/market changes";

  return { input, allocation, picks, notes, rebalanceFrequency };
}
