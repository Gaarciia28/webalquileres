"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Wallet } from "lucide-react";
import { useToast } from "./ToastProvider";
import { formatEuro } from "@/lib/services/financialCalculator";
import type { Household } from "@prisma/client";

export function EconomySection({ household }: { household: Household }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    incomePerson1Name: household.incomePerson1Name,
    incomePerson1: String(household.incomePerson1),
    incomePerson2Name: household.incomePerson2Name,
    incomePerson2: String(household.incomePerson2),
    minSavingsDesired: String(household.minSavingsDesired),
    emergencyFundGoal: String(household.emergencyFundGoal),
  });
  const router = useRouter();
  const { showToast } = useToast();

  const total = household.incomePerson1 + household.incomePerson2;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/household", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incomePerson1Name: form.incomePerson1Name,
          incomePerson1: Number(form.incomePerson1) || 0,
          incomePerson2Name: form.incomePerson2Name,
          incomePerson2: Number(form.incomePerson2) || 0,
          minSavingsDesired: Number(form.minSavingsDesired) || 0,
          emergencyFundGoal: Number(form.emergencyFundGoal) || 0,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se ha podido guardar.", "error");
        return;
      }
      showToast("Datos economicos actualizados.", "success");
      setEditing(false);
      router.refresh();
    } catch {
      showToast("No se ha podido guardar.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-100">
          <Wallet className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-500" /> Nuestra economia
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
        <div className="grid sm:grid-cols-2 gap-3 text-sm dark:text-slate-300">
          <p>
            {household.incomePerson1Name}: <strong>{formatEuro(household.incomePerson1)}</strong>
          </p>
          <p>
            {household.incomePerson2Name}: <strong>{formatEuro(household.incomePerson2)}</strong>
          </p>
          <p className="sm:col-span-2 text-base">
            Ingresos netos mensuales conjuntos: <strong className="text-emerald-700 dark:text-emerald-400">{formatEuro(total)}</strong>
          </p>
          <p>
            Ahorro minimo deseado: <strong>{formatEuro(household.minSavingsDesired)}</strong>
          </p>
          <p>
            Fondo de emergencia objetivo: <strong>{formatEuro(household.emergencyFundGoal)}</strong>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="grid sm:grid-cols-2 gap-3 text-sm">
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Nombre persona 1</span>
            <input
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.incomePerson1Name}
              onChange={(e) => setForm((f) => ({ ...f, incomePerson1Name: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Ingresos persona 1 (EUR/mes)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.incomePerson1}
              onChange={(e) => setForm((f) => ({ ...f, incomePerson1: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Nombre persona 2</span>
            <input
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.incomePerson2Name}
              onChange={(e) => setForm((f) => ({ ...f, incomePerson2Name: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Ingresos persona 2 (EUR/mes)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.incomePerson2}
              onChange={(e) => setForm((f) => ({ ...f, incomePerson2: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Ahorro minimo deseado (EUR/mes)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.minSavingsDesired}
              onChange={(e) => setForm((f) => ({ ...f, minSavingsDesired: e.target.value }))}
            />
          </label>
          <label className="block">
            <span className="block text-slate-600 mb-1 dark:text-slate-400">Fondo de emergencia objetivo (EUR)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              value={form.emergencyFundGoal}
              onChange={(e) => setForm((f) => ({ ...f, emergencyFundGoal: e.target.value }))}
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
