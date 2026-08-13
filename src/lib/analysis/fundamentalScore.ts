import type { Fundamentals, ScoreBreakdown, TechnicalSignal } from "@/lib/types";

function scoreToLabel(score: number): ScoreBreakdown["label"] {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 40) return "Neutral";
  if (score >= 20) return "Weak";
  return "Poor";
}

/**
 * Rule-based fundamental score (0-100) built from valuation, profitability,
 * leverage, and growth. Weights favour durable growth + return on equity
 * over raw cheapness, consistent with a "quality at a reasonable price"
 * approach suited to mid/long-term holding.
 */
export function scoreFundamentals(f: Fundamentals): ScoreBreakdown {
  const signals: TechnicalSignal[] = [];
  let points = 0;
  let maxPoints = 0;

  // Valuation: P/E (20 pts) — reward reasonable P/E, penalize extremes.
  maxPoints += 20;
  if (f.peRatio != null && f.peRatio > 0) {
    let pePts: number;
    let status: TechnicalSignal["status"];
    if (f.peRatio < 15) {
      pePts = 18;
      status = "bullish";
    } else if (f.peRatio < 30) {
      pePts = 20;
      status = "bullish";
    } else if (f.peRatio < 50) {
      pePts = 10;
      status = "neutral";
    } else {
      pePts = 4;
      status = "bearish";
    }
    points += pePts;
    signals.push({ key: "pe", label: "Valuation (P/E)", status, detail: `Trailing P/E of ${f.peRatio.toFixed(1)}x.` });
  } else {
    signals.push({ key: "pe", label: "Valuation (P/E)", status: "neutral", detail: "P/E not available (can happen for loss-making or newly listed companies)." });
  }

  // Profitability: ROE (25 pts)
  maxPoints += 25;
  if (f.roe != null) {
    let roePts: number;
    let status: TechnicalSignal["status"];
    if (f.roe >= 20) {
      roePts = 25;
      status = "bullish";
    } else if (f.roe >= 12) {
      roePts = 17;
      status = "bullish";
    } else if (f.roe >= 5) {
      roePts = 8;
      status = "neutral";
    } else {
      roePts = 2;
      status = "bearish";
    }
    points += roePts;
    signals.push({ key: "roe", label: "Return on Equity", status, detail: `ROE of ${f.roe.toFixed(1)}% — measures how efficiently the company turns shareholder capital into profit.` });
  }

  // Leverage: Debt/Equity (15 pts)
  maxPoints += 15;
  if (f.debtToEquity != null) {
    let dePts: number;
    let status: TechnicalSignal["status"];
    if (f.debtToEquity < 0.3) {
      dePts = 15;
      status = "bullish";
    } else if (f.debtToEquity < 1) {
      dePts = 10;
      status = "neutral";
    } else if (f.debtToEquity < 2) {
      dePts = 5;
      status = "bearish";
    } else {
      dePts = 0;
      status = "bearish";
    }
    points += dePts;
    signals.push({ key: "de", label: "Debt-to-Equity", status, detail: `D/E ratio of ${f.debtToEquity.toFixed(2)} — lower generally means less financial risk.` });
  }

  // Growth: revenue + EPS growth (25 pts)
  maxPoints += 25;
  const growthVals = [f.revenueGrowthYoY, f.epsGrowthYoY].filter((v): v is number => v != null);
  if (growthVals.length > 0) {
    const avgGrowth = growthVals.reduce((a, b) => a + b, 0) / growthVals.length;
    let growthPts: number;
    let status: TechnicalSignal["status"];
    if (avgGrowth >= 20) {
      growthPts = 25;
      status = "bullish";
    } else if (avgGrowth >= 10) {
      growthPts = 18;
      status = "bullish";
    } else if (avgGrowth >= 0) {
      growthPts = 10;
      status = "neutral";
    } else {
      growthPts = 2;
      status = "bearish";
    }
    points += growthPts;
    signals.push({
      key: "growth",
      label: "Growth (revenue & EPS, YoY)",
      status,
      detail: `Average of revenue growth (${f.revenueGrowthYoY?.toFixed(1) ?? "n/a"}%) and EPS growth (${f.epsGrowthYoY?.toFixed(1) ?? "n/a"}%) is ${avgGrowth.toFixed(1)}%.`,
    });
  }

  // Profit margin (15 pts)
  maxPoints += 15;
  if (f.profitMarginPct != null) {
    let pmPts: number;
    let status: TechnicalSignal["status"];
    if (f.profitMarginPct >= 15) {
      pmPts = 15;
      status = "bullish";
    } else if (f.profitMarginPct >= 7) {
      pmPts = 9;
      status = "neutral";
    } else if (f.profitMarginPct >= 0) {
      pmPts = 4;
      status = "neutral";
    } else {
      pmPts = 0;
      status = "bearish";
    }
    points += pmPts;
    signals.push({ key: "margin", label: "Profit Margin", status, detail: `Net profit margin of ${f.profitMarginPct.toFixed(1)}%.` });
  }

  const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 50;
  return { score, label: scoreToLabel(score), signals };
}
