import { SMA, EMA, RSI, MACD, BollingerBands } from "technicalindicators";
import type { Candle, IndicatorSeries } from "@/lib/types";

/** Left-pads an indicator output (which is shorter than the input) back to the input length with nulls. */
function padLeft<T>(values: T[], targetLength: number): (T | null)[] {
  const padCount = targetLength - values.length;
  if (padCount <= 0) return values;
  return [...new Array(padCount).fill(null), ...values];
}

export function computeIndicators(candles: Candle[]): IndicatorSeries {
  const close = candles.map((c) => c.close);
  const volume = candles.map((c) => c.volume);
  const n = close.length;

  const sma20 = padLeft(SMA.calculate({ period: 20, values: close }), n);
  const sma50 = padLeft(SMA.calculate({ period: 50, values: close }), n);
  const sma200 = padLeft(SMA.calculate({ period: 200, values: close }), n);
  const ema20 = padLeft(EMA.calculate({ period: 20, values: close }), n);
  const rsi14 = padLeft(RSI.calculate({ period: 14, values: close }), n);
  const macd = padLeft(
    MACD.calculate({
      values: close,
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      SimpleMAOscillator: false,
      SimpleMASignal: false,
    }),
    n
  ).map((v) => v ?? {});
  const bollinger = padLeft(
    BollingerBands.calculate({ period: 20, values: close, stdDev: 2 }),
    n
  ).map((v) => v ?? {});
  const avgVolume20 = padLeft(SMA.calculate({ period: 20, values: volume }), n);

  return { sma20, sma50, sma200, ema20, rsi14, macd, bollinger, avgVolume20 };
}
