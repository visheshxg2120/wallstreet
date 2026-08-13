import type { FundAnalysis, StockAnalysis } from "@/lib/types";
import { STOCK_UNIVERSE } from "@/lib/data/stockUniverse";
import { discoverFundUniverse } from "@/lib/data/mfapiProvider";
import { DEMO_FUND_TEMPLATES, FUND_RISK_BY_CATEGORY } from "@/lib/data/fundUniverse";
import { analyzeStock } from "@/lib/analysis/stockAnalysis";
import { analyzeFund } from "@/lib/analysis/fundAnalysis";
import { cached, TTL } from "@/lib/data/cache";

async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx]);
    }
  }
  await Promise.all(new Array(Math.min(limit, items.length)).fill(0).map(() => worker()));
  return results;
}

export async function getAllStockAnalyses(): Promise<StockAnalysis[]> {
  return cached("all-stocks", TTL.CANDLES, async () => {
    return mapWithConcurrency(STOCK_UNIVERSE, 8, (meta) => analyzeStock(meta));
  });
}

export async function getAllFundAnalyses(): Promise<FundAnalysis[]> {
  return cached("all-funds", TTL.FUND_NAV, async () => {
    let universe = await discoverFundUniverse();
    if (universe.length === 0) {
      universe = DEMO_FUND_TEMPLATES.map((t) => ({
        schemeCode: t.schemeCode,
        name: t.name,
        category: t.category,
        riskLevel: FUND_RISK_BY_CATEGORY[t.category],
      }));
    }
    return mapWithConcurrency(universe, 6, (meta) => analyzeFund(meta));
  });
}
