import type { ScoreBreakdown } from "@/lib/types";
import clsx from "clsx";

const LABEL_STYLES: Record<ScoreBreakdown["label"], string> = {
  Strong: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  Good: "bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-300",
  Neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  Weak: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  Poor: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export default function ScoreBadge({ score, label, size = "md" }: { score: number; label: ScoreBreakdown["label"]; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        LABEL_STYLES[label],
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3.5 py-1.5 text-base"
      )}
    >
      {score}
      <span className="opacity-80">· {label}</span>
    </span>
  );
}
