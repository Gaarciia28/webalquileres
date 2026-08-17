import { PiggyBank } from "lucide-react";
import { formatEuro } from "@/lib/services/financialCalculator";

export function EmergencyFundCard({
  goal,
  monthlySavings,
  monthsToReach,
}: {
  goal: number;
  monthlySavings: number;
  monthsToReach: number | null;
}) {
  return (
    <section className="card p-4 sm:p-5">
      <h2 className="font-semibold text-slate-900 flex items-center gap-2 mb-2 dark:text-slate-100">
        <PiggyBank className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-500" /> Fondo de emergencia
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Objetivo: <strong className="text-slate-900 dark:text-slate-100">{formatEuro(goal)}</strong>
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Ahorro mensual estimado (con los gastos actuales):{" "}
        <strong className="text-slate-900 dark:text-slate-100">{formatEuro(monthlySavings)}</strong>
      </p>
      <p className="mt-2 text-sm">
        {monthsToReach === null ? (
          <span className="text-red-700 dark:text-red-400">
            Con el ahorro mensual actual no seria posible alcanzar el fondo de emergencia.
          </span>
        ) : (
          <span className="text-slate-700 dark:text-slate-300">
            Alcanzariais el objetivo en aproximadamente{" "}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {monthsToReach} {monthsToReach === 1 ? "mes" : "meses"}
            </strong>
            .
          </span>
        )}
      </p>
    </section>
  );
}
