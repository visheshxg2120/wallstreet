import { getAllFundAnalyses } from "@/lib/screener";
import FundScreenerClient from "@/components/FundScreenerClient";
import Disclaimer from "@/components/Disclaimer";

export const metadata = { title: "Mutual Fund Screener — WallStreet" };

export default async function FundsPage() {
  const analyses = await getAllFundAnalyses();
  const isDemo = analyses.some((a) => a.profile.source === "demo");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mutual Fund Screener</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Direct-growth mutual funds discovered live from AMFI/mfapi.in and ranked by long-run CAGR, consistency, and drawdown control.
        </p>
      </div>
      {isDemo && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
          Showing demo data — live mfapi.in access isn&apos;t reachable from this environment. Run the app on a machine with normal
          internet access to see real, live-discovered mutual funds.
        </div>
      )}
      <FundScreenerClient analyses={analyses} />
      <Disclaimer />
    </div>
  );
}
