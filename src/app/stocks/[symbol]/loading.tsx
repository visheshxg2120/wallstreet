export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-72 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-96 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
