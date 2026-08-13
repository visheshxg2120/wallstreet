import type { FundCategory } from "@/lib/types";

// mfapi.in (AMFI mirror) hosts the full ~30,000 scheme universe, which is far
// too large to screen in one pass. Instead of hardcoding specific scheme
// codes (which drift as funds get renamed/merged and can't be verified from
// here), we discover live candidates by searching representative category
// keywords, then classify each result by name pattern. This keeps the
// screener honest: every fund it shows is whatever the live API actually
// returns for that category, not a fixed guess.
export const FUND_CATEGORY_SEARCH_TERMS: { term: string; category: FundCategory }[] = [
  { term: "Bluechip", category: "Large Cap" },
  { term: "Large Cap Fund", category: "Large Cap" },
  { term: "Flexi Cap Fund", category: "Flexi Cap" },
  { term: "Multi Cap Fund", category: "Flexi Cap" },
  { term: "Mid Cap Fund", category: "Mid Cap" },
  { term: "Small Cap Fund", category: "Small Cap" },
  { term: "ELSS", category: "ELSS" },
  { term: "Tax Saver", category: "ELSS" },
  { term: "Index Fund", category: "Index Fund" },
  { term: "Nifty 50 Index", category: "Index Fund" },
  { term: "Balanced Advantage", category: "Hybrid" },
  { term: "Hybrid Equity", category: "Hybrid" },
  { term: "Corporate Bond Fund", category: "Debt" },
  { term: "Liquid Fund", category: "Debt" },
];

export const FUND_RISK_BY_CATEGORY: Record<FundCategory, "Low" | "Moderate" | "High" | "Very High"> = {
  "Large Cap": "Moderate",
  "Flexi Cap": "High",
  "Mid Cap": "High",
  "Small Cap": "Very High",
  ELSS: "High",
  "Index Fund": "Moderate",
  Hybrid: "Moderate",
  Debt: "Low",
};

// Only used when live mfapi.in access is unavailable, so the screener still
// has something to render. Clearly synthetic — not real fund identities.
export const DEMO_FUND_TEMPLATES: { schemeCode: string; name: string; category: FundCategory }[] = [
  { schemeCode: "DEMO001", name: "Demo Large Cap Growth Fund", category: "Large Cap" },
  { schemeCode: "DEMO002", name: "Demo Bluechip Equity Fund", category: "Large Cap" },
  { schemeCode: "DEMO003", name: "Demo Flexi Cap Opportunities Fund", category: "Flexi Cap" },
  { schemeCode: "DEMO004", name: "Demo Multi Cap Value Fund", category: "Flexi Cap" },
  { schemeCode: "DEMO005", name: "Demo Mid Cap Advantage Fund", category: "Mid Cap" },
  { schemeCode: "DEMO006", name: "Demo Emerging Mid Cap Fund", category: "Mid Cap" },
  { schemeCode: "DEMO007", name: "Demo Small Cap Discovery Fund", category: "Small Cap" },
  { schemeCode: "DEMO008", name: "Demo Micro & Small Cap Fund", category: "Small Cap" },
  { schemeCode: "DEMO009", name: "Demo ELSS Tax Saver Fund", category: "ELSS" },
  { schemeCode: "DEMO010", name: "Demo Long Term Equity Saver Fund", category: "ELSS" },
  { schemeCode: "DEMO011", name: "Demo Nifty 50 Index Fund", category: "Index Fund" },
  { schemeCode: "DEMO012", name: "Demo Sensex Index Fund", category: "Index Fund" },
  { schemeCode: "DEMO013", name: "Demo Balanced Advantage Fund", category: "Hybrid" },
  { schemeCode: "DEMO014", name: "Demo Equity Savings Hybrid Fund", category: "Hybrid" },
  { schemeCode: "DEMO015", name: "Demo Corporate Bond Fund", category: "Debt" },
  { schemeCode: "DEMO016", name: "Demo Liquid Reserve Fund", category: "Debt" },
];

export function classifyFundCategory(schemeName: string): FundCategory {
  const n = schemeName.toLowerCase();
  if (n.includes("liquid") || n.includes("overnight") || n.includes("corporate bond") || n.includes("debt") || n.includes("gilt") || n.includes("banking & psu"))
    return "Debt";
  if (n.includes("balanced advantage") || n.includes("hybrid") || n.includes("equity savings") || n.includes("aggressive hybrid"))
    return "Hybrid";
  if (n.includes("index") || n.includes("nifty") && n.includes("etf") === false && n.includes("fund"))
    return "Index Fund";
  if (n.includes("elss") || n.includes("tax saver") || n.includes("tax plan"))
    return "ELSS";
  if (n.includes("small cap")) return "Small Cap";
  if (n.includes("mid cap") || n.includes("midcap")) return "Mid Cap";
  if (n.includes("flexi cap") || n.includes("multi cap") || n.includes("multicap")) return "Flexi Cap";
  if (n.includes("large cap") || n.includes("bluechip") || n.includes("blue chip")) return "Large Cap";
  return "Flexi Cap";
}
