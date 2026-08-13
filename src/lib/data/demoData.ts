import type { Candle, Fundamentals, FundNavPoint, StockMeta } from "@/lib/types";

// Deterministic pseudo-random data generator used ONLY when live data
// providers (Yahoo Finance / mfapi.in) are unreachable. Seeded by symbol so
// the same instrument always renders the same demo chart/numbers within a
// session, instead of jittering on every request. This is clearly synthetic
// data for demonstrating the app's UI and analysis pipeline — never real
// market data.

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dateNDaysAgo(n: number): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Generates ~1 year of daily OHLCV candles with a mild trend + volatility regime derived from the seed. */
export function generateDemoCandles(seedKey: string, days = 260, basePrice?: number): Candle[] {
  const rand = mulberry32(hashSeed(seedKey));
  const candles: Candle[] = [];
  let price = basePrice ?? 200 + rand() * 2800;
  // Drift between -0.05% and +0.12% per day on average, biased by seed.
  const drift = (rand() - 0.35) * 0.0015;
  const volRegime = 0.012 + rand() * 0.018;

  let cursor = dateNDaysAgo(days * 1.45); // approx account for weekends
  let generated = 0;
  while (generated < days) {
    const day = cursor.getUTCDay();
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000);
    if (day === 0 || day === 6) continue; // skip weekends -> trading days only

    const noise = (rand() - 0.5) * 2 * volRegime;
    const change = drift + noise;
    const open = price;
    const close = Math.max(1, open * (1 + change));
    const wick = Math.abs(close - open) * (0.3 + rand() * 1.2);
    const high = Math.max(open, close) + wick * rand();
    const low = Math.max(0.5, Math.min(open, close) - wick * rand());
    const volume = Math.round(500000 + rand() * 4500000);

    candles.push({
      time: toISODate(cursor),
      open: round2(open),
      high: round2(high),
      low: round2(low),
      close: round2(close),
      volume,
    });

    price = close;
    generated++;
  }
  return candles;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function generateDemoFundamentals(seedKey: string, meta: StockMeta): Fundamentals {
  const rand = mulberry32(hashSeed(seedKey + "|fund"));
  const sectorPeBias: Partial<Record<string, number>> = {
    "Information Technology": 24,
    Financials: 16,
    FMCG: 45,
    Energy: 14,
    Healthcare: 30,
    Automobile: 22,
    "Metals & Mining": 10,
    Industrials: 28,
    "Consumer Durables": 55,
    Telecom: 40,
    Utilities: 12,
    "Cement & Construction": 25,
    Chemicals: 26,
    Realty: 20,
  };
  const peBase = sectorPeBias[meta.sector] ?? 25;
  return {
    peRatio: round2(Math.max(4, peBase * (0.5 + rand()))),
    pbRatio: round2(1 + rand() * 8),
    roe: round2(5 + rand() * 25),
    debtToEquity: round2(rand() * 1.5),
    epsGrowthYoY: round2(-10 + rand() * 40),
    revenueGrowthYoY: round2(-5 + rand() * 30),
    profitMarginPct: round2(3 + rand() * 25),
    dividendYieldPct: round2(rand() * 3),
    marketCapCr: Math.round((meta.marketCapTier === "Large Cap" ? 80000 : 15000) + rand() * (meta.marketCapTier === "Large Cap" ? 1500000 : 60000)),
    fiftyTwoWeekHigh: null,
    fiftyTwoWeekLow: null,
  };
}

export function generateDemoNavHistory(seedKey: string, years = 5): FundNavPoint[] {
  const rand = mulberry32(hashSeed(seedKey + "|nav"));
  const points: FundNavPoint[] = [];
  let nav = 20 + rand() * 80;
  const annualDrift = 0.08 + rand() * 0.14; // 8%-22% long run demo CAGR
  const dailyDrift = Math.pow(1 + annualDrift, 1 / 252) - 1;
  const vol = 0.006 + rand() * 0.012;

  // Walk calendar-accurate from exactly `years` years ago (via
  // setUTCFullYear, so leap years are handled correctly) up through today,
  // pushing one point per weekday. Stopping at a fixed *point count* instead
  // (252/year) undershoots the calendar span, since real weekday density is
  // ~261/year — that previously left the "latest" point months in the past
  // and broke the 5Y CAGR anniversary lookup below.
  const end = new Date();
  const start = new Date(end);
  start.setUTCFullYear(start.getUTCFullYear() - years);

  for (let cursor = start; cursor.getTime() <= end.getTime(); cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)) {
    const day = cursor.getUTCDay();
    if (day === 0 || day === 6) continue;
    const noise = (rand() - 0.5) * 2 * vol;
    nav = Math.max(1, nav * (1 + dailyDrift + noise));
    points.push({ date: toISODate(cursor), nav: round2(nav) });
  }
  return points;
}
