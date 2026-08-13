export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-96 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-96 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Fetching and scoring the stock universe — this can take a few seconds on first load.
      </p>
    </div>
  );
}
