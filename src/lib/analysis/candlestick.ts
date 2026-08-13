import {
  doji,
  dragonflydoji,
  gravestonedoji,
  hammerpattern,
  hangingman,
  shootingstar,
  bullishengulfingpattern,
  bearishengulfingpattern,
  bullishharami,
  bearishharami,
  morningstar,
  eveningstar,
  morningdojistar,
  eveningdojistar,
  threewhitesoldiers,
  threeblackcrows,
  piercingline,
  darkcloudcover,
  bullishmarubozu,
  bearishmarubozu,
  tweezertop,
  tweezerbottom,
} from "technicalindicators";
import type { Candle, DetectedPattern } from "@/lib/types";
import { CANDLESTICK_PATTERNS, getPatternInfo } from "@/content/candlestickPatterns";

type StockDataLike = { open: number[]; high: number[]; low: number[]; close: number[] };
type Detector = (data: StockDataLike) => boolean;

// Every detector inspects only the *last* `requiredCount` candles of
// whatever window we hand it, so passing a fixed trailing window (large
// enough to cover the longest pattern, 5 candles) and sliding it across the
// series lets us scan the whole history without needing the library's
// internal requiredCount per pattern.
const DETECTORS: { id: string; fn: Detector }[] = [
  { id: "doji", fn: doji },
  { id: "dragonflydoji", fn: dragonflydoji },
  { id: "gravestonedoji", fn: gravestonedoji },
  { id: "hammerpattern", fn: hammerpattern },
  { id: "hangingman", fn: hangingman },
  { id: "shootingstar", fn: shootingstar },
  { id: "bullishengulfingpattern", fn: bullishengulfingpattern },
  { id: "bearishengulfingpattern", fn: bearishengulfingpattern },
  { id: "bullishharami", fn: bullishharami },
  { id: "bearishharami", fn: bearishharami },
  { id: "morningstar", fn: morningstar },
  { id: "eveningstar", fn: eveningstar },
  { id: "morningdojistar", fn: morningdojistar },
  { id: "eveningdojistar", fn: eveningdojistar },
  { id: "threewhitesoldiers", fn: threewhitesoldiers },
  { id: "threeblackcrows", fn: threeblackcrows },
  { id: "piercingline", fn: piercingline },
  { id: "darkcloudcover", fn: darkcloudcover },
  { id: "bullishmarubozu", fn: bullishmarubozu },
  { id: "bearishmarubozu", fn: bearishmarubozu },
  { id: "tweezertop", fn: tweezertop },
  { id: "tweezerbottom", fn: tweezerbottom },
];

const WINDOW = 5;

/** Scans the full candle history and returns every detected candlestick pattern, most recent first. */
export function detectPatterns(candles: Candle[], maxResults = 25): DetectedPattern[] {
  const detected: DetectedPattern[] = [];
  if (candles.length < 2) return detected;

  for (let i = WINDOW - 1; i < candles.length; i++) {
    const slice = candles.slice(i - WINDOW + 1, i + 1);
    const data: StockDataLike = {
      open: slice.map((c) => c.open),
      high: slice.map((c) => c.high),
      low: slice.map((c) => c.low),
      close: slice.map((c) => c.close),
    };
    for (const { id, fn } of DETECTORS) {
      let matched = false;
      try {
        matched = !!fn(data);
      } catch {
        matched = false;
      }
      if (matched) {
        const info = getPatternInfo(id);
        if (!info) continue;
        detected.push({
          index: i,
          time: candles[i].time,
          patternId: id,
          patternName: info.name,
          bias: info.bias,
          reliability: info.reliability,
          explanation: info.whatItMeans,
        });
      }
    }
  }

  return detected.sort((a, b) => b.index - a.index).slice(0, maxResults);
}

export { CANDLESTICK_PATTERNS };
