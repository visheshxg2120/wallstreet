import { getAllStockAnalyses } from "@/lib/screener";
import StockScreenerClient from "@/components/StockScreenerClient";
import Disclaimer from "@/components/Disclaimer";

export const metadata = { title: "Stock Screener — WallStreet" };

export default async function StocksPage() {
  const analyses = await getAllStockAnalyses();
  const isDemo = analyses.some((a) => a.profile.source === "demo");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Stock Screener</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          NSE stocks ranked by a rule-based blend of technical momentum and fundamental quality. Filter by sector, market-cap tier, and
          minimum score.
        </p>
      </div>
      {isDemo && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Showing demo data — live Yahoo Finance access isn&apos;t reachable from this environment. Run the app on a machine with normal
          internet access to see live NSE prices and fundamentals.
        </div>
      )}
      <StockScreenerClient analyses={analyses} />
      <Disclaimer />
    </div>
  );
}
