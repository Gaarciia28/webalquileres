"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, SlidersHorizontal } from "lucide-react";
import { useToast } from "./ToastProvider";
import type { FinancialConfig } from "@prisma/client";

export function FinancialConfigSection({ config }: { config: FinancialConfig }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    viableMaxPercent: String(config.viableMaxPercent),
    adjustedMaxPercent: String(config.adjustedMaxPercent),
    minComfortableRemaining: String(config.minComfortableRemaining),
    minAcceptableRemaining: String(config.minAcceptableRemaining),
    estimatedMonthlyUtilities: String(config.estimatedMonthlyUtilities),
  });
  const router = useRouter();
  const { showToast } = useToast();

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          viableMaxPercent: Number(form.viableMaxPercent) || 0,
          adjustedMaxPercent: Number(form.adjustedMaxPercent) || 0,
          minComfortableRemaining: Number(form.minComfortableRemaining) || 0,
          minAcceptableRemaining: Number(form.minAcceptableRemaining) || 0,
          estimatedMonthlyUtilities: Number(form.estimatedMonthlyUtilities) || 0,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se ha podido guardar la configuracion.", "error");
        return;
      }
      showToast("Configuracion financiera actualizada.", "success");
      setEditing(false);
      router.refresh();
    } catch {
      showToast("No se ha podido guardar la configuracion.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-100">
          <SlidersHorizontal className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-500" /> Configuracion financiera
        </h2>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <Pencil className="h-3.5 w-3.5" /> Editar
          </button>
        )}
      </div>

      {!editing ? (
        <div className="grid sm:grid-cols-2 gap-2 text-sm text-slate-700 dark:text-slate-300">
          <p>🟢 Viable hasta: <strong>{config.viableMaxPercent}%</strong> de ingresos en vivienda</p>
          <p>🔴 No recomendable a partir de: <strong>{config.adjustedMaxPercent}%</strong></p>
          <p>Remanente minimo comodo: <strong>{config.minComfortableRemaining} €</strong></p>
          <p>Remanente minimo aceptable: <strong>{config.minAcceptableRemaining} €</strong></p>
          <p className="sm:col-span-2">
            Gastos estimados de suministros (para el alquiler maximo recomendado):{" "}
            <strong>{config.estimatedMonthlyUtilities} €</strong>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-3 text-sm">
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">% maximo para Viable</span>
            <input
              type="number"
              min="1"
              max="100"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.viableMaxPercent}
              onChange={(e) => setForm((f) => ({ ...f, viableMaxPercent: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">% maximo para Ajustado (por encima = No recomendable)</span>
            <input
              type="number"
              min="1"
              max="100"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.adjustedMaxPercent}
              onChange={(e) => setForm((f) => ({ ...f, adjustedMaxPercent: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Remanente minimo comodo (EUR)</span>
            <input
              type="number"
              min="0"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.minComfortableRemaining}
              onChange={(e) => setForm((f) => ({ ...f, minComfortableRemaining: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Remanente minimo aceptable (EUR)</span>
            <input
              type="number"
              min="0"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.minAcceptableRemaining}
              onChange={(e) => setForm((f) => ({ ...f, minAcceptableRemaining: e.target.value }))}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Gastos estimados de suministros (EUR/mes)</span>
            <input
              type="number"
              min="0"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.estimatedMonthlyUtilities}
              onChange={(e) => setForm((f) => ({ ...f, estimatedMonthlyUtilities: e.target.value }))}
            />
          </label>
          <div className="sm:col-span-2 flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
