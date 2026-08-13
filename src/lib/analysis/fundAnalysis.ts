import type { FundAnalysis, FundMeta } from "@/lib/types";
import { getFundProfile } from "@/lib/data/mfapiProvider";
import { scoreFund } from "@/lib/analysis/fundScore";

export async function analyzeFund(meta: FundMeta): Promise<FundAnalysis> {
  const profile = await getFundProfile(meta);
  const score = scoreFund(profile.returns);
  return { profile, score };
}
