import type { ScoreBreakdown } from "@/lib/types";

function scoreToLabel(score: number): ScoreBreakdown["label"] {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 40) return "Neutral";
  if (score >= 20) return "Weak";
  return "Poor";
}

/**
 * Blends technical and fundamental scores. Fundamentals are weighted
 * slightly higher (55/45) since the app is oriented around mid/long-term
 * investing rather than short-term trading — technicals mainly help with
 * entry timing and trend confirmation on top of a fundamentally sound pick.
 */
export function computeComposite(technical: ScoreBreakdown, fundamental: ScoreBreakdown): ScoreBreakdown {
  const score = Math.round(technical.score * 0.45 + fundamental.score * 0.55);
  return {
    score,
    label: scoreToLabel(score),
    signals: [...fundamental.signals, ...technical.signals],
  };
}
