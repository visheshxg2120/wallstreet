import { getAllStockAnalyses, getAllFundAnalyses } from "@/lib/screener";
import type { FundPickCandidate, StockPickCandidate } from "@/lib/types";
import StrategyForm from "@/components/StrategyForm";
import Disclaimer from "@/components/Disclaimer";

export const metadata = { title: "Strategy Builder — WallStreet" };

export default async function PortfolioPage() {
  const [stockAnalyses, fundAnalyses] = await Promise.all([getAllStockAnalyses(), getAllFundAnalyses()]);

  const stocks: StockPickCandidate[] = stockAnalyses.map((a) => ({
    symbol: a.profile.meta.symbol,
    name: a.profile.meta.name,
    sector: a.profile.meta.sector,
    marketCapTier: a.profile.meta.marketCapTier,
    compositeScore: a.composite.score,
    compositeLabel: a.composite.label,
  }));

  const funds: FundPickCandidate[] = fundAnalyses.map((a) => ({
    schemeCode: a.profile.meta.schemeCode,
    name: a.profile.meta.name,
    category: a.profile.meta.category,
    score: a.score.score,
    scoreLabel: a.score.label,
    cagr3y: a.profile.returns.cagr3y,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Strategy Builder</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Tell us how much you want to invest, how often, and how much risk you&apos;re comfortable with — we&apos;ll turn the screener&apos;s
          top-ranked stocks and funds into a concrete allocation.
        </p>
      </div>
      <StrategyForm stocks={stocks} funds={funds} />
      <Disclaimer />
    </div>
  );
}
