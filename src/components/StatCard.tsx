export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "positive" | "warning" | "negative";
}) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-700 dark:text-emerald-400"
      : tone === "warning"
        ? "text-amber-700 dark:text-amber-400"
        : tone === "negative"
          ? "text-red-700 dark:text-red-400"
          : "text-slate-900 dark:text-slate-100";

  return (
    <div className="card p-4 flex flex-col gap-1 min-w-0">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-500 truncate dark:text-slate-400">
        {label}
      </span>
      <span className={`text-2xl font-semibold ${toneClass} truncate`}>{value}</span>
      {hint && <span className="text-xs text-slate-500 truncate dark:text-slate-400">{hint}</span>}
    </div>
  );
}
