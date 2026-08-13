export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-40 w-full animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-72 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
