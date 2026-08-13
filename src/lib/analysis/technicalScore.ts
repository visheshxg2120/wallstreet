import type { Candle, DetectedPattern, IndicatorSeries, ScoreBreakdown, TechnicalSignal } from "@/lib/types";

function last<T>(arr: T[]): T | undefined {
  return arr[arr.length - 1];
}

function scoreToLabel(score: number): ScoreBreakdown["label"] {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 40) return "Neutral";
  if (score >= 20) return "Weak";
  return "Poor";
}

/**
 * Rule-based technical score (0-100) built from trend, momentum, volume, and
 * recent candlestick behaviour. This mirrors how a discretionary technical
 * screener would reason, made explicit and explainable rather than a black box.
 */
export function scoreTechnicals(candles: Candle[], indicators: IndicatorSeries, patterns: DetectedPattern[]): ScoreBreakdown {
  const signals: TechnicalSignal[] = [];
  const price = last(candles)?.close ?? 0;
  const sma20 = last(indicators.sma20) ?? null;
  const sma50 = last(indicators.sma50) ?? null;
  const sma200 = last(indicators.sma200) ?? null;
  const rsi = last(indicators.rsi14) ?? null;
  const macd = last(indicators.macd);
  const boll = last(indicators.bollinger);
  const vol = last(candles)?.volume ?? 0;
  const avgVol = last(indicators.avgVolume20) ?? null;

  let points = 0;
  let maxPoints = 0;

  // Trend: price vs moving averages (30 pts)
  maxPoints += 30;
  if (sma20 != null && sma50 != null && sma200 != null) {
    let trendPts = 0;
    if (price > sma20) trendPts += 8;
    if (price > sma50) trendPts += 8;
    if (sma50 > sma200) trendPts += 14; // golden-cross regime
    points += trendPts;
    signals.push({
      key: "trend",
      label: "Trend (price vs 20/50/200-day averages)",
      status: sma50 > sma200 && price > sma50 ? "bullish" : sma50 < sma200 && price < sma50 ? "bearish" : "neutral",
      detail:
        sma50 > sma200
          ? `Price is trading in an uptrend regime (50-day average above 200-day average). Price is currently ${price > sma50 ? "above" : "below"} its 50-day average.`
          : `Price is trading in a downtrend regime (50-day average below 200-day average). Price is currently ${price > sma50 ? "above" : "below"} its 50-day average.`,
    });
  } else {
    signals.push({ key: "trend", label: "Trend (price vs 20/50/200-day averages)", status: "neutral", detail: "Not enough history yet to establish a moving-average trend." });
  }

  // Momentum: RSI (25 pts)
  maxPoints += 25;
  if (rsi != null) {
    let rsiPts = 0;
    let status: TechnicalSignal["status"] = "neutral";
    let detail = "";
    if (rsi >= 50 && rsi <= 70) {
      rsiPts = 25;
      status = "bullish";
      detail = `RSI(14) is ${rsi.toFixed(1)} — healthy bullish momentum without being overbought.`;
    } else if (rsi > 70) {
      rsiPts = 12;
      status = "bearish";
      detail = `RSI(14) is ${rsi.toFixed(1)} — overbought, momentum may be stretched and due for a pullback.`;
    } else if (rsi >= 30 && rsi < 50) {
      rsiPts = 12;
      status = "neutral";
      detail = `RSI(14) is ${rsi.toFixed(1)} — momentum is soft but not oversold.`;
    } else {
      rsiPts = 5;
      status = "bearish";
      detail = `RSI(14) is ${rsi.toFixed(1)} — oversold, downside momentum is strong (can also precede a bounce).`;
    }
    points += rsiPts;
    signals.push({ key: "rsi", label: "Momentum (RSI-14)", status, detail });
  }

  // MACD (20 pts)
  maxPoints += 20;
  if (macd && macd.MACD != null && macd.signal != null) {
    const bullish = macd.MACD > macd.signal;
    points += bullish ? 20 : 5;
    signals.push({
      key: "macd",
      label: "MACD crossover",
      status: bullish ? "bullish" : "bearish",
      detail: bullish
        ? "MACD line is above its signal line — short-term momentum favours buyers."
        : "MACD line is below its signal line — short-term momentum favours sellers.",
    });
  }

  // Volume confirmation (15 pts)
  maxPoints += 15;
  if (avgVol != null && avgVol > 0) {
    const ratio = vol / avgVol;
    let volPts = 7;
    let status: TechnicalSignal["status"] = "neutral";
    if (ratio > 1.3 && price > (sma20 ?? price)) {
      volPts = 15;
      status = "bullish";
    } else if (ratio > 1.3 && price < (sma20 ?? price)) {
      volPts = 3;
      status = "bearish";
    }
    points += volPts;
    signals.push({
      key: "volume",
      label: "Volume confirmation",
      status,
      detail: `Latest volume is ${ratio.toFixed(2)}x the 20-day average — ${ratio > 1.3 ? "notably elevated" : "in line with recent activity"}.`,
    });
  }

  // Bollinger position (10 pts)
  maxPoints += 10;
  if (boll && boll.upper != null && boll.lower != null && boll.middle != null) {
    const bandWidth = boll.upper - boll.lower || 1;
    const posPct = ((price - boll.lower) / bandWidth) * 100;
    let bollPts = 5;
    let status: TechnicalSignal["status"] = "neutral";
    if (posPct > 80) {
      bollPts = 6;
      status = "bearish";
    } else if (posPct < 20) {
      bollPts = 6;
      status = "bullish";
    } else if (posPct >= 40 && posPct <= 70) {
      bollPts = 10;
      status = "bullish";
    }
    points += bollPts;
    signals.push({
      key: "bollinger",
      label: "Bollinger Band position",
      status,
      detail: `Price sits at ${posPct.toFixed(0)}% of the current Bollinger Band range (0% = lower band, 100% = upper band).`,
    });
  }

  // Recent candlestick pattern bias (bonus, capped)
  const recentPatterns = patterns.filter((p) => p.index >= candles.length - 5);
  if (recentPatterns.length > 0) {
    const bullishCount = recentPatterns.filter((p) => p.bias === "bullish").length;
    const bearishCount = recentPatterns.filter((p) => p.bias === "bearish").length;
    const net = bullishCount - bearishCount;
    signals.push({
      key: "patterns",
      label: "Recent candlestick patterns",
      status: net > 0 ? "bullish" : net < 0 ? "bearish" : "neutral",
      detail: `${recentPatterns.length} pattern(s) detected in the last 5 sessions (${bullishCount} bullish, ${bearishCount} bearish). See the pattern list below for details.`,
    });
  }

  const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 50;
  return { score, label: scoreToLabel(score), signals };
}
