import { NextResponse } from "next/server";
import { getStockMeta } from "@/lib/data/stockUniverse";
import { analyzeStock } from "@/lib/analysis/stockAnalysis";

export async function GET(_req: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const meta = getStockMeta(symbol);
  if (!meta) {
    return NextResponse.json({ error: "Unknown symbol" }, { status: 404 });
  }
  const analysis = await analyzeStock(meta);
  return NextResponse.json({
    symbol: analysis.profile.meta.symbol,
    name: analysis.profile.meta.name,
    price: analysis.profile.quote.price,
    changePct: analysis.profile.quote.changePct,
    compositeScore: analysis.composite.score,
    compositeLabel: analysis.composite.label,
    source: analysis.profile.source,
  });
}
