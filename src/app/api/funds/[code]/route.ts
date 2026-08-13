import { NextResponse } from "next/server";
import type { FundMeta } from "@/lib/types";
import { getFundProfile } from "@/lib/data/mfapiProvider";
import { scoreFund } from "@/lib/analysis/fundScore";
import { DEMO_FUND_TEMPLATES, FUND_RISK_BY_CATEGORY } from "@/lib/data/fundUniverse";

function resolveFundMeta(code: string): FundMeta {
  const demo = DEMO_FUND_TEMPLATES.find((t) => t.schemeCode === code);
  if (demo) return { schemeCode: code, name: demo.name, category: demo.category, riskLevel: FUND_RISK_BY_CATEGORY[demo.category] };
  return { schemeCode: code, name: `Scheme ${code}`, category: "Flexi Cap", riskLevel: "High" };
}

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const seedMeta = resolveFundMeta(code);
  const profile = await getFundProfile(seedMeta);
  const score = scoreFund(profile.returns);
  return NextResponse.json({
    schemeCode: profile.meta.schemeCode,
    name: profile.meta.name,
    category: profile.meta.category,
    latestNav: profile.latestNav,
    cagr3y: profile.returns.cagr3y,
    score: score.score,
    scoreLabel: score.label,
    source: profile.source,
  });
}
