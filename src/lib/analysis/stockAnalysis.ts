import type { StockAnalysis, StockMeta, StockProfile } from "@/lib/types";
import { computeIndicators } from "@/lib/analysis/indicators";
import { detectPatterns } from "@/lib/analysis/candlestick";
import { scoreTechnicals } from "@/lib/analysis/technicalScore";
import { scoreFundamentals } from "@/lib/analysis/fundamentalScore";
import { computeComposite } from "@/lib/analysis/compositeScore";
import { getStockProfile } from "@/lib/data/yahooProvider";

export function analyzeProfile(profile: StockProfile): StockAnalysis {
  const indicators = computeIndicators(profile.candles);
  const patterns = detectPatterns(profile.candles);
  const technical = scoreTechnicals(profile.candles, indicators, patterns);
  const fundamental = scoreFundamentals(profile.fundamentals);
  const composite = computeComposite(technical, fundamental);
  return { profile, indicators, patterns, technical, fundamental, composite };
}

export async function analyzeStock(meta: StockMeta): Promise<StockAnalysis> {
  const profile = await getStockProfile(meta);
  return analyzeProfile(profile);
}
