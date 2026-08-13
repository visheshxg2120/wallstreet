export type PatternBias = "bullish" | "bearish" | "neutral";
export type PatternReliability = "low" | "medium" | "high";

export interface CandlestickPatternInfo {
  id: string;
  name: string;
  bias: PatternBias;
  reliability: PatternReliability;
  candleCount: number;
  summary: string;
  whatItMeans: string;
  howToTrade: string;
}

// Educational reference used both by the "Learn candlesticks" page and by
// the live pattern-spotter on stock detail pages, so the explanation a user
// reads always matches the definition actually used to detect the pattern.
export const CANDLESTICK_PATTERNS: CandlestickPatternInfo[] = [
  {
    id: "doji",
    name: "Doji",
    bias: "neutral",
    reliability: "medium",
    candleCount: 1,
    summary: "Open and close are almost equal, leaving a tiny or absent body with wicks on either side.",
    whatItMeans:
      "A Doji shows buyers and sellers fought to a standstill during the session — neither side could push price meaningfully away from the open. On its own it's indecision, not a signal. Context is everything: a Doji after a strong uptrend can warn buyers are losing conviction; after a downtrend it can warn sellers are running out of steam.",
    howToTrade:
      "Don't act on a Doji alone. Wait for the next candle to confirm direction — a strong bullish candle after a Doji at support strengthens a reversal case; a strong bearish candle after a Doji at resistance strengthens a breakdown case.",
  },
  {
    id: "dragonflydoji",
    name: "Dragonfly Doji",
    bias: "bullish",
    reliability: "medium",
    candleCount: 1,
    summary: "A Doji with a long lower wick and little/no upper wick — price sold off hard then fully recovered to the open.",
    whatItMeans:
      "Sellers pushed price sharply lower during the session, but buyers stepped in and drove it all the way back to the open. That's a classic signature of rejected lower prices, especially meaningful after a downtrend or at a known support level.",
    howToTrade:
      "Most useful near support after a decline, ideally with above-average volume. Confirm with a bullish candle the next session before treating it as a reversal.",
  },
  {
    id: "gravestonedoji",
    name: "Gravestone Doji",
    bias: "bearish",
    reliability: "medium",
    candleCount: 1,
    summary: "A Doji with a long upper wick and little/no lower wick — price rallied hard then fully gave it back.",
    whatItMeans:
      "Buyers pushed price sharply higher intraday, but sellers took full control and dragged it back down to the open. It signals rejected higher prices — a caution sign after an uptrend or at resistance.",
    howToTrade:
      "Watch for it near resistance or after an extended rally. Confirm with a bearish candle the next session before assuming a top is in.",
  },
  {
    id: "hammerpattern",
    name: "Hammer",
    bias: "bullish",
    reliability: "medium",
    candleCount: 5,
    summary: "A small body near the top of the range with a long lower wick, appearing after a downtrend.",
    whatItMeans:
      "Sellers drove price well below the open during the session, but buyers overwhelmed them and pushed the close back near the high. Appearing after a decline, it suggests selling pressure may be exhausting.",
    howToTrade:
      "Treat as a potential bottoming signal, not a guarantee. Many traders wait for the next candle to close above the hammer's high before buying, and place a stop below the hammer's low.",
  },
  {
    id: "hangingman",
    name: "Hanging Man",
    bias: "bearish",
    reliability: "medium",
    candleCount: 5,
    summary: "Same shape as a Hammer — small body, long lower wick — but appearing after an uptrend.",
    whatItMeans:
      "Even though buyers rescued the close, the fact that sellers were able to push price sharply lower intraday during an uptrend is a warning sign: demand may be weakening at higher levels.",
    howToTrade:
      "Wait for the next candle to close below the Hanging Man's low as confirmation before treating it as a top signal — it can also simply resolve as continuation.",
  },
  {
    id: "shootingstar",
    name: "Shooting Star",
    bias: "bearish",
    reliability: "medium",
    candleCount: 5,
    summary: "A small body near the bottom of the range with a long upper wick, appearing after an uptrend.",
    whatItMeans:
      "Buyers pushed price sharply higher intraday, but sellers overwhelmed them and dragged the close back near the low. After a rally, this signals fading upward momentum.",
    howToTrade:
      "Look for confirmation via a bearish close the following session, and consider it more meaningful near a known resistance zone or round number.",
  },
  {
    id: "bullishengulfingpattern",
    name: "Bullish Engulfing",
    bias: "bullish",
    reliability: "high",
    candleCount: 2,
    summary: "A small bearish candle is completely 'engulfed' by a larger bullish candle the next session.",
    whatItMeans:
      "Sellers were in control on day one, but buyers overwhelmed the entire prior session's range on day two — a decisive shift in momentum. It's one of the more reliable two-candle reversal signals, especially after a downtrend.",
    howToTrade:
      "Stronger when it forms at support with rising volume on the engulfing candle. A stop below the pattern's low is a common risk-management placement.",
  },
  {
    id: "bearishengulfingpattern",
    name: "Bearish Engulfing",
    bias: "bearish",
    reliability: "high",
    candleCount: 2,
    summary: "A small bullish candle is completely 'engulfed' by a larger bearish candle the next session.",
    whatItMeans:
      "Buyers controlled day one, but sellers erased the entire prior range on day two — a decisive shift toward supply. Most meaningful after an uptrend or at resistance.",
    howToTrade:
      "Watch for confirmation via continued weakness the next session; volume expansion on the bearish candle adds conviction.",
  },
  {
    id: "bullishharami",
    name: "Bullish Harami",
    bias: "bullish",
    reliability: "medium",
    candleCount: 2,
    summary: "A large bearish candle followed by a small bullish candle contained entirely within the prior body.",
    whatItMeans:
      "Momentum that was clearly bearish suddenly compresses into a small range — sellers are hesitating. It's a softer signal than an engulfing pattern since the second candle only needs to sit inside the first, not exceed it.",
    howToTrade:
      "Treat as an early warning of slowing downside momentum rather than a strong buy trigger; look for a follow-through bullish candle.",
  },
  {
    id: "bearishharami",
    name: "Bearish Harami",
    bias: "bearish",
    reliability: "medium",
    candleCount: 2,
    summary: "A large bullish candle followed by a small bearish candle contained entirely within the prior body.",
    whatItMeans:
      "Strong buying suddenly compresses into indecision — a caution flag that upward momentum may be stalling.",
    howToTrade:
      "Best used alongside other resistance signals; wait for a follow-through bearish candle before treating it as a reversal.",
  },
  {
    id: "morningstar",
    name: "Morning Star",
    bias: "bullish",
    reliability: "high",
    candleCount: 3,
    summary: "A three-candle bottoming pattern: a long bearish candle, a small-bodied indecision candle, then a strong bullish candle.",
    whatItMeans:
      "Downward momentum (candle 1), stalls into indecision (candle 2), then buyers seize control decisively (candle 3). It's one of the more respected reversal patterns because it shows the full transition from selling to buying pressure.",
    howToTrade:
      "More reliable after an extended downtrend and with the third candle closing well into the first candle's body, ideally on strong volume.",
  },
  {
    id: "eveningstar",
    name: "Evening Star",
    bias: "bearish",
    reliability: "high",
    candleCount: 3,
    summary: "A three-candle topping pattern: a long bullish candle, a small-bodied indecision candle, then a strong bearish candle.",
    whatItMeans:
      "Upward momentum stalls and then reverses decisively — the mirror image of a Morning Star. A well-regarded topping signal, especially after an extended rally.",
    howToTrade:
      "Watch for the third candle to close well into the first candle's body; stronger when it appears at a known resistance level.",
  },
  {
    id: "morningdojistar",
    name: "Morning Doji Star",
    bias: "bullish",
    reliability: "high",
    candleCount: 3,
    summary: "A Morning Star where the middle candle is a Doji — an even clearer moment of indecision before the reversal.",
    whatItMeans:
      "Same story as a Morning Star, but the pause in the middle is a true Doji, underscoring just how balanced buyers and sellers were before bulls took over.",
    howToTrade:
      "Treat similarly to a Morning Star; the Doji middle candle often makes this variant slightly more reliable.",
  },
  {
    id: "eveningdojistar",
    name: "Evening Doji Star",
    bias: "bearish",
    reliability: "high",
    candleCount: 3,
    summary: "An Evening Star where the middle candle is a Doji.",
    whatItMeans: "Same story as an Evening Star, with a true Doji pause underscoring the exhaustion of buying pressure before sellers took over.",
    howToTrade: "Treat similarly to an Evening Star; watch for confirmation and ideally a resistance zone.",
  },
  {
    id: "threewhitesoldiers",
    name: "Three White Soldiers",
    bias: "bullish",
    reliability: "high",
    candleCount: 3,
    summary: "Three consecutive strong bullish candles, each closing higher than the last with small wicks.",
    whatItMeans:
      "Sustained, steady buying pressure over three sessions — a strong continuation or reversal signal depending on where it appears. Unlike a single big green candle, the persistence across three days suggests broader conviction.",
    howToTrade:
      "Very extended runs of this pattern can also mean a stock is overbought short-term — check RSI alongside it rather than chasing blindly.",
  },
  {
    id: "threeblackcrows",
    name: "Three Black Crows",
    bias: "bearish",
    reliability: "high",
    candleCount: 3,
    summary: "Three consecutive strong bearish candles, each closing lower than the last with small wicks.",
    whatItMeans: "Sustained, steady selling pressure over three sessions — the bearish mirror of Three White Soldiers.",
    howToTrade: "Check RSI for oversold conditions before assuming further downside is likely; sharp three-day drops often see a bounce.",
  },
  {
    id: "piercingline",
    name: "Piercing Line",
    bias: "bullish",
    reliability: "medium",
    candleCount: 2,
    summary: "A bearish candle followed by a bullish candle that opens below the prior low but closes above the prior candle's midpoint.",
    whatItMeans: "Sellers gapped price lower to start the session, but buyers fought back hard enough to close deep into the prior red candle's body — a meaningful shift in control.",
    howToTrade: "More convincing after a downtrend; look for the second candle's close to be more than halfway up the first candle's body.",
  },
  {
    id: "darkcloudcover",
    name: "Dark Cloud Cover",
    bias: "bearish",
    reliability: "medium",
    candleCount: 2,
    summary: "A bullish candle followed by a bearish candle that opens above the prior high but closes below the prior candle's midpoint.",
    whatItMeans: "The mirror image of a Piercing Line — a strong open that fails, with sellers dragging price deep into the prior green candle's body.",
    howToTrade: "More convincing after an uptrend or at resistance; watch for confirmation the next session.",
  },
  {
    id: "bullishmarubozu",
    name: "Bullish Marubozu",
    bias: "bullish",
    reliability: "medium",
    candleCount: 1,
    summary: "A long bullish candle with little to no wicks — the open is (near) the low and the close is (near) the high.",
    whatItMeans: "Buyers were in control from the opening bell to the close with almost no pushback from sellers — strong, one-sided conviction.",
    howToTrade: "Often signals continuation when it appears mid-trend; on its own it doesn't tell you when momentum will fade, so pair with volume and indicator context.",
  },
  {
    id: "bearishmarubozu",
    name: "Bearish Marubozu",
    bias: "bearish",
    reliability: "medium",
    candleCount: 1,
    summary: "A long bearish candle with little to no wicks — the open is (near) the high and the close is (near) the low.",
    whatItMeans: "Sellers dominated the entire session with essentially no recovery attempt from buyers.",
    howToTrade: "Often signals continuation of a downswing; treat as a strong short-term momentum read rather than a standalone reversal signal.",
  },
  {
    id: "tweezertop",
    name: "Tweezer Top",
    bias: "bearish",
    reliability: "low",
    candleCount: 5,
    summary: "Two (or more) candles with matching highs, the first bullish and the second bearish, after an uptrend.",
    whatItMeans: "Price tested the same ceiling twice and got rejected both times — a sign that resistance is holding.",
    howToTrade: "Weaker in isolation; combine with resistance levels, volume, or an oscillator like RSI for confirmation.",
  },
  {
    id: "tweezerbottom",
    name: "Tweezer Bottom",
    bias: "bullish",
    reliability: "low",
    candleCount: 5,
    summary: "Two (or more) candles with matching lows, the first bearish and the second bullish, after a downtrend.",
    whatItMeans: "Price tested the same floor twice and held both times — a sign that support is holding.",
    howToTrade: "Weaker in isolation; combine with support levels, volume, or an oscillator like RSI for confirmation.",
  },
];

export function getPatternInfo(id: string): CandlestickPatternInfo | undefined {
  return CANDLESTICK_PATTERNS.find((p) => p.id === id);
}
