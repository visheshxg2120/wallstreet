import type { FundCategory, FundMeta, FundNavPoint, FundProfile } from "@/lib/types";
import { cached, TTL } from "@/lib/data/cache";
import { classifyFundCategory, FUND_CATEGORY_SEARCH_TERMS, FUND_RISK_BY_CATEGORY } from "@/lib/data/fundUniverse";
import { generateDemoNavHistory } from "@/lib/data/demoData";
import { computeFundReturns } from "@/lib/analysis/fundScore";

const BASE = "https://api.mfapi.in";

interface MfApiSearchResult {
  schemeCode: number;
  schemeName: string;
}

interface MfApiNavResponse {
  meta: { scheme_name: string; fund_house?: string };
  data: { date: string; nav: string }[]; // date is DD-MM-YYYY, newest first
}

async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`mfapi request failed: ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

function ddmmyyyyToIso(d: string): string {
  const [dd, mm, yyyy] = d.split("-");
  return `${yyyy}-${mm}-${dd}`;
}

/** Discovers a screener universe by searching representative category keywords against the live mfapi.in scheme directory. */
export async function discoverFundUniverse(maxPerCategory = 4): Promise<FundMeta[]> {
  return cached("fund-universe", TTL.FUND_SEARCH, async () => {
    const seen = new Map<string, FundMeta>();
    for (const { term, category } of FUND_CATEGORY_SEARCH_TERMS) {
      try {
        const results = await fetchJson<MfApiSearchResult[]>(`${BASE}/mf/search?q=${encodeURIComponent(term)}`);
        // Prefer "Direct Growth" plans: lower expense ratio, no distributor
        // commission baked in, and the standard choice for self-directed
        // investors comparing raw fund performance.
        const preferred = results.filter((r) => /direct/i.test(r.schemeName) && /growth/i.test(r.schemeName));
        const pool = preferred.length > 0 ? preferred : results;
        let count = 0;
        for (const r of pool) {
          if (count >= maxPerCategory) break;
          const code = String(r.schemeCode);
          if (seen.has(code)) continue;
          const resolvedCategory: FundCategory = classifyFundCategory(r.schemeName) ?? category;
          seen.set(code, {
            schemeCode: code,
            name: r.schemeName,
            category: resolvedCategory,
            riskLevel: FUND_RISK_BY_CATEGORY[resolvedCategory],
          });
          count++;
        }
      } catch {
        // Skip this search term; other terms may still succeed.
        continue;
      }
    }
    return Array.from(seen.values());
  });
}

async function fetchNavHistory(schemeCode: string): Promise<{ meta: FundMeta; nav: FundNavPoint[] } | null> {
  return cached(`fund-nav:${schemeCode}`, TTL.FUND_NAV, async () => {
    try {
      const res = await fetchJson<MfApiNavResponse>(`${BASE}/mf/${schemeCode}`);
      const nav: FundNavPoint[] = res.data
        .map((d) => ({ date: ddmmyyyyToIso(d.date), nav: parseFloat(d.nav) }))
        .filter((d) => !Number.isNaN(d.nav))
        .reverse(); // mfapi returns newest-first; we want chronological
      if (nav.length < 60) return null;
      const category = classifyFundCategory(res.meta.scheme_name);
      const meta: FundMeta = {
        schemeCode,
        name: res.meta.scheme_name,
        category,
        riskLevel: FUND_RISK_BY_CATEGORY[category],
      };
      return { meta, nav };
    } catch {
      return null;
    }
  });
}

export async function getFundProfile(meta: FundMeta): Promise<FundProfile> {
  const live = await fetchNavHistory(meta.schemeCode);
  if (live) {
    const latestNav = live.nav[live.nav.length - 1]?.nav ?? 0;
    return {
      meta: live.meta,
      navHistory: live.nav,
      returns: computeFundReturns(live.nav),
      latestNav,
      source: "live",
    };
  }
  const nav = generateDemoNavHistory(meta.schemeCode + meta.name);
  return {
    meta,
    navHistory: nav,
    returns: computeFundReturns(nav),
    latestNav: nav[nav.length - 1]?.nav ?? 0,
    source: "demo",
  };
}
