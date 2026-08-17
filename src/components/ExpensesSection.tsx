"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, ReceiptText, Trash2 } from "lucide-react";
import { useToast } from "./ToastProvider";
import { formatEuro } from "@/lib/services/financialCalculator";
import type { Expense } from "@prisma/client";
import type { ExpenseCategoryKey as ExpenseCategory } from "@/types/domain";

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  VIVIENDA: "Vivienda",
  TRANSPORTE: "Transporte",
  ALIMENTACION: "Alimentacion",
  SUSCRIPCIONES: "Suscripciones",
  OTROS: "Otros",
};

const CATEGORY_ORDER: ExpenseCategory[] = [
  "VIVIENDA",
  "TRANSPORTE",
  "ALIMENTACION",
  "SUSCRIPCIONES",
  "OTROS",
];

export function ExpensesSection({ expenses }: { expenses: Expense[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newExpense, setNewExpense] = useState({
    category: "OTROS" as ExpenseCategory,
    name: "",
    amount: "",
    recurring: true,
  });

  const totalMonthly = expenses.filter((e) => e.recurring).reduce((s, e) => s + e.amount, 0);

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se ha podido eliminar el gasto.", "error");
        return;
      }
      router.refresh();
    } catch {
      showToast("No se ha podido eliminar el gasto.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newExpense.name.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: newExpense.category,
          name: newExpense.name.trim(),
          amount: Number(newExpense.amount) || 0,
          recurring: newExpense.recurring,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se ha podido anadir el gasto.", "error");
        return;
      }
      setNewExpense({ category: "OTROS", name: "", amount: "", recurring: true });
      showToast("Gasto anadido.", "success");
      router.refresh();
    } catch {
      showToast("No se ha podido anadir el gasto.", "error");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-100">
          <ReceiptText className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-500" /> Gastos mensuales
        </h2>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          Total recurrente: <strong className="text-slate-800 dark:text-slate-200">{formatEuro(totalMonthly)}</strong>
        </span>
      </div>

      <div className="space-y-4">
        {CATEGORY_ORDER.map((cat) => {
          const items = expenses.filter((e) => e.category === cat);
          if (items.length === 0) return null;
          return (
            <div key={cat}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5 dark:text-slate-400">
                {CATEGORY_LABELS[cat]}
              </h3>
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {items.map((exp) => (
                  <li key={exp.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="text-slate-700 truncate dark:text-slate-300">
                      {exp.name} {!exp.recurring && <em className="text-slate-400 dark:text-slate-500">(puntual)</em>}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{formatEuro(exp.amount)}</span>
                      <button
                        onClick={() => handleDelete(exp.id)}
                        disabled={busyId === exp.id}
                        aria-label={`Eliminar ${exp.name}`}
                        className="text-slate-400 hover:text-red-600 disabled:opacity-50 dark:text-slate-500 dark:hover:text-red-400"
                      >
                        {busyId === exp.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-end gap-2 dark:border-slate-800">
        <label className="text-sm">
          <span className="block text-slate-600 mb-1 dark:text-slate-400">Categoria</span>
          <select
            value={newExpense.category}
            onChange={(e) => setNewExpense((f) => ({ ...f, category: e.target.value as ExpenseCategory }))}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm flex-1 min-w-[140px]">
          <span className="block text-slate-600 mb-1 dark:text-slate-400">Concepto</span>
          <input
            type="text"
            value={newExpense.name}
            onChange={(e) => setNewExpense((f) => ({ ...f, name: e.target.value }))}
            placeholder="p. ej. Netflix"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="text-sm w-28">
          <span className="block text-slate-600 mb-1 dark:text-slate-400">Importe (EUR)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={newExpense.amount}
            onChange={(e) => setNewExpense((f) => ({ ...f, amount: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="text-sm flex items-center gap-1.5 pb-2">
          <input
            type="checkbox"
            checked={newExpense.recurring}
            onChange={(e) => setNewExpense((f) => ({ ...f, recurring: e.target.checked }))}
            className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-900"
          />
          Recurrente
        </label>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Anadir gasto
        </button>
      </form>
    </section>
  );
}
