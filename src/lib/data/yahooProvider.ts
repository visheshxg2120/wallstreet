import YahooFinance from "yahoo-finance2";
import type { Candle, Fundamentals, StockMeta, StockProfile, StockQuote } from "@/lib/types";
import { cached, TTL } from "@/lib/data/cache";
import { generateDemoCandles, generateDemoFundamentals } from "@/lib/data/demoData";

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

async function fetchCandles(meta: StockMeta): Promise<Candle[]> {
  return cached(`candles:${meta.yahooSymbol}`, TTL.CANDLES, async () => {
    const period1 = new Date();
    period1.setUTCFullYear(period1.getUTCFullYear() - 1);
    const result = await yf.chart(meta.yahooSymbol, {
      period1,
      interval: "1d",
      return: "array",
    });
    return result.quotes
      .filter((q) => q.open != null && q.high != null && q.low != null && q.close != null)
      .map((q) => ({
        time: q.date.toISOString().slice(0, 10),
        open: q.open as number,
        high: q.high as number,
        low: q.low as number,
        close: q.close as number,
        volume: q.volume ?? 0,
      }));
  });
}

async function fetchQuoteAndFundamentals(meta: StockMeta): Promise<{ quote: StockQuote; fundamentals: Fundamentals }> {
  return cached(`fundamentals:${meta.yahooSymbol}`, TTL.FUNDAMENTALS, async () => {
    const summary = await yf.quoteSummary(meta.yahooSymbol, {
      modules: ["price", "summaryDetail", "defaultKeyStatistics", "financialData"],
    });

    const price = summary.price;
    const detail = summary.summaryDetail;
    const stats = summary.defaultKeyStatistics;
    const fin = summary.financialData;

    const quote: StockQuote = {
      symbol: meta.symbol,
      price: price?.regularMarketPrice ?? 0,
      change: price?.regularMarketChange ?? 0,
      changePct: (price?.regularMarketChangePercent ?? 0) * 100,
      currency: price?.currency ?? "INR",
    };

    const fundamentals: Fundamentals = {
      peRatio: detail?.trailingPE ?? null,
      pbRatio: stats?.priceToBook ?? null,
      roe: fin?.returnOnEquity != null ? fin.returnOnEquity * 100 : null,
      debtToEquity: fin?.debtToEquity != null ? fin.debtToEquity / 100 : null,
      epsGrowthYoY: stats?.earningsQuarterlyGrowth != null ? stats.earningsQuarterlyGrowth * 100 : null,
      revenueGrowthYoY: fin?.revenueGrowth != null ? fin.revenueGrowth * 100 : null,
      profitMarginPct: fin?.profitMargins != null ? fin.profitMargins * 100 : null,
      dividendYieldPct: detail?.dividendYield != null ? detail.dividendYield * 100 : null,
      marketCapCr: detail?.marketCap != null ? detail.marketCap / 1e7 : null,
      fiftyTwoWeekHigh: detail?.fiftyTwoWeekHigh ?? null,
      fiftyTwoWeekLow: detail?.fiftyTwoWeekLow ?? null,
    };

    return { quote, fundamentals };
  });
}

/**
 * Fetches a full stock profile (quote + fundamentals + 1y daily candles) from
 * Yahoo Finance. Falls back to deterministic demo data if the live fetch
 * fails for any reason (network policy, rate limiting, symbol issues) so the
 * app remains usable offline / in restricted sandboxes.
 */
export async function getStockProfile(meta: StockMeta): Promise<StockProfile> {
  try {
    const [candles, { quote, fundamentals }] = await Promise.all([
      fetchCandles(meta),
      fetchQuoteAndFundamentals(meta),
    ]);
    if (candles.length < 30) throw new Error("Insufficient live candle data");
    return { meta, quote, fundamentals, candles, source: "live" };
  } catch {
    return buildDemoProfile(meta);
  }
}

export function buildDemoProfile(meta: StockMeta): StockProfile {
  const candles = generateDemoCandles(meta.yahooSymbol);
  const fundamentals = generateDemoFundamentals(meta.yahooSymbol, meta);
  fundamentals.fiftyTwoWeekHigh = Math.max(...candles.map((c) => c.high));
  fundamentals.fiftyTwoWeekLow = Math.min(...candles.map((c) => c.low));
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2] ?? last;
  const quote: StockQuote = {
    symbol: meta.symbol,
    price: last.close,
    change: last.close - prev.close,
    changePct: ((last.close - prev.close) / prev.close) * 100,
    currency: "INR",
  };
  return { meta, quote, fundamentals, candles, source: "demo" };
}
