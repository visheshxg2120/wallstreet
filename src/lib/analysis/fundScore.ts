import type { FundNavPoint, FundReturns, ScoreBreakdown, TechnicalSignal } from "@/lib/types";

function scoreToLabel(score: number): ScoreBreakdown["label"] {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 40) return "Neutral";
  if (score >= 20) return "Weak";
  return "Poor";
}

function findNavNearDate(nav: FundNavPoint[], targetDate: Date): FundNavPoint | null {
  const targetTime = targetDate.getTime();
  let best: FundNavPoint | null = null;
  let bestDiff = Infinity;
  for (const point of nav) {
    const diff = Math.abs(new Date(point.date).getTime() - targetTime);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = point;
    }
  }
  // Reject matches more than 20 days off target so short-history funds don't
  // get a bogus "5y" figure computed from whatever their oldest point is.
  return bestDiff <= 20 * 24 * 60 * 60 * 1000 ? best : null;
}

function cagr(startNav: number, endNav: number, years: number): number | null {
  if (startNav <= 0 || years <= 0) return null;
  return (Math.pow(endNav / startNav, 1 / years) - 1) * 100;
}

export function computeFundReturns(navHistory: FundNavPoint[]): FundReturns {
  if (navHistory.length < 30) {
    return { cagr1y: null, cagr3y: null, cagr5y: null, volatilityPct: null, maxDrawdownPct: null };
  }
  const latest = navHistory[navHistory.length - 1];
  const latestDate = new Date(latest.date);

  const oneYearAgo = new Date(latestDate);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const threeYearsAgo = new Date(latestDate);
  threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
  const fiveYearsAgo = new Date(latestDate);
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);

  const nav1y = findNavNearDate(navHistory, oneYearAgo);
  const nav3y = findNavNearDate(navHistory, threeYearsAgo);
  const nav5y = findNavNearDate(navHistory, fiveYearsAgo);

  const cagr1y = nav1y ? cagr(nav1y.nav, latest.nav, 1) : null;
  const cagr3y = nav3y ? cagr(nav3y.nav, latest.nav, 3) : null;
  const cagr5y = nav5y ? cagr(nav5y.nav, latest.nav, 5) : null;

  // Annualized volatility from daily returns.
  const dailyReturns: number[] = [];
  for (let i = 1; i < navHistory.length; i++) {
    const prev = navHistory[i - 1].nav;
    const cur = navHistory[i].nav;
    if (prev > 0) dailyReturns.push((cur - prev) / prev);
  }
  let volatilityPct: number | null = null;
  if (dailyReturns.length > 5) {
    const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
    const variance = dailyReturns.reduce((a, b) => a + (b - mean) ** 2, 0) / dailyReturns.length;
    volatilityPct = Math.sqrt(variance) * Math.sqrt(252) * 100;
  }

  // Max drawdown across full history.
  let peak = navHistory[0].nav;
  let maxDrawdown = 0;
  for (const point of navHistory) {
    if (point.nav > peak) peak = point.nav;
    const drawdown = (peak - point.nav) / peak;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;
  }

  return { cagr1y, cagr3y, cagr5y, volatilityPct, maxDrawdownPct: maxDrawdown * 100 };
}

/**
 * Rule-based fund score (0-100) rewarding consistent long-run compounding
 * with contained drawdowns, over funds that spike on short windows.
 */
export function scoreFund(returns: FundReturns): ScoreBreakdown {
  const signals: TechnicalSignal[] = [];
  let points = 0;
  let maxPoints = 0;

  maxPoints += 35;
  if (returns.cagr3y != null) {
    let pts: number;
    let status: TechnicalSignal["status"];
    if (returns.cagr3y >= 18) {
      pts = 35;
      status = "bullish";
    } else if (returns.cagr3y >= 12) {
      pts = 26;
      status = "bullish";
    } else if (returns.cagr3y >= 6) {
      pts = 14;
      status = "neutral";
    } else {
      pts = 4;
      status = "bearish";
    }
    points += pts;
    signals.push({ key: "cagr3y", label: "3-Year CAGR", status, detail: `Annualized return over the last 3 years: ${returns.cagr3y.toFixed(1)}%.` });
  }

  maxPoints += 25;
  if (returns.cagr5y != null) {
    let pts: number;
    let status: TechnicalSignal["status"];
    if (returns.cagr5y >= 15) {
      pts = 25;
      status = "bullish";
    } else if (returns.cagr5y >= 10) {
      pts = 18;
      status = "bullish";
    } else if (returns.cagr5y >= 5) {
      pts = 10;
      status = "neutral";
    } else {
      pts = 3;
      status = "bearish";
    }
    points += pts;
    signals.push({ key: "cagr5y", label: "5-Year CAGR", status, detail: `Annualized return over the last 5 years: ${returns.cagr5y.toFixed(1)}% — the best single indicator of long-run consistency.` });
  }

  maxPoints += 20;
  if (returns.cagr1y != null && returns.cagr3y != null) {
    const consistent = Math.abs(returns.cagr1y - returns.cagr3y) < 15;
    const pts = consistent ? 20 : 8;
    points += pts;
    signals.push({
      key: "consistency",
      label: "Consistency (1Y vs 3Y)",
      status: consistent ? "bullish" : "neutral",
      detail: consistent
        ? "Recent 1-year performance is broadly in line with the 3-year trend — returns look steady rather than driven by a single spike."
        : "Recent 1-year performance diverges notably from the 3-year trend — check whether that's a rough patch or an unsustainable rally.",
    });
  }

  maxPoints += 20;
  if (returns.maxDrawdownPct != null) {
    let pts: number;
    let status: TechnicalSignal["status"];
    if (returns.maxDrawdownPct < 15) {
      pts = 20;
      status = "bullish";
    } else if (returns.maxDrawdownPct < 30) {
      pts = 13;
      status = "neutral";
    } else if (returns.maxDrawdownPct < 45) {
      pts = 6;
      status = "bearish";
    } else {
      pts = 2;
      status = "bearish";
    }
    points += pts;
    signals.push({ key: "drawdown", label: "Max Drawdown", status, detail: `Largest peak-to-trough fall in NAV over the fund's available history: ${returns.maxDrawdownPct.toFixed(1)}%.` });
  }

  const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 50;
  return { score, label: scoreToLabel(score), signals };
}
