"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { ViabilityBadge } from "./ViabilityBadge";
import { ExportExcelButton } from "./ExportExcelButton";
import { formatEuro } from "@/lib/services/financialCalculator";
import type { ViabilityRating } from "@/types/finance";

export interface ComparatorRow {
  id: string;
  title: string;
  source: string;
  url: string;
  price: number | null;
  pricePerM2: number | null;
  surface: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  housingCost: number;
  percentHousing: number;
  totalExpenses: number;
  remainingMoney: number;
  initialTotal: number;
  rating: ViabilityRating;
}

type SortKey =
  | "price"
  | "pricePerM2"
  | "housingCost"
  | "remainingMoney"
  | "percentHousing"
  | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  price: "Precio",
  pricePerM2: "Precio/m²",
  housingCost: "Coste total",
  remainingMoney: "Dinero restante",
  percentHousing: "% ingresos",
  rating: "Valoracion",
};

const RATING_ORDER: Record<ViabilityRating, number> = { VIABLE: 0, AJUSTADO: 1, NO_RECOMENDABLE: 2 };

function SortHeader({
  sortKeyName,
  sortKey,
  sortDir,
  onToggle,
}: {
  sortKeyName: SortKey;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onToggle: (key: SortKey) => void;
}) {
  const active = sortKey === sortKeyName;
  return (
    <button
      onClick={() => onToggle(sortKeyName)}
      className={`inline-flex items-center gap-1 font-semibold ${active ? "text-emerald-700 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400"}`}
    >
      {SORT_LABELS[sortKeyName]}
      {active ? (
        sortDir === "asc" ? (
          <ArrowUp className="h-3.5 w-3.5" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5" />
        )
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
      )}
    </button>
  );
}

export function ComparatorTable({ rows }: { rows: ComparatorRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(rows.map((r) => r.id)));
  const [sortKey, setSortKey] = useState<SortKey>("housingCost");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const selectedRows = rows.filter((r) => selected.has(r.id));

  const sorted = useMemo(() => {
    const copy = [...selectedRows];
    copy.sort((a, b) => {
      let diff = 0;
      if (sortKey === "rating") {
        diff = RATING_ORDER[a.rating] - RATING_ORDER[b.rating];
      } else {
        const av = a[sortKey] ?? Number.POSITIVE_INFINITY;
        const bv = b[sortKey] ?? Number.POSITIVE_INFINITY;
        diff = av - bv;
      }
      return sortDir === "asc" ? diff : -diff;
    });
    return copy;
  }, [selectedRows, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {rows.map((r) => (
          <label
            key={r.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <input
              type="checkbox"
              checked={selected.has(r.id)}
              onChange={() => toggle(r.id)}
              className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-900"
            />
            {r.title}
          </label>
        ))}
        <div className="ml-auto">
          <ExportExcelButton
            propertyIds={sorted.map((r) => r.id)}
            label="📊 Exportar seleccionadas"
          />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead className="bg-slate-50 text-left dark:bg-slate-800/60">
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="px-4 py-3">Vivienda</th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
              <th className="px-4 py-3">m²</th>
              <th className="px-4 py-3">Hab.</th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="pricePerM2" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="housingCost" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="percentHousing" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="remainingMoney" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
              <th className="px-4 py-3">Coste inicial</th>
              <th className="px-4 py-3">
                <SortHeader sortKeyName="rating" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="px-4 py-3 font-medium text-slate-900 max-w-[220px] truncate dark:text-slate-100" title={r.title}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {r.title}
                  </a>
                </td>
                <td className="px-4 py-3">{r.price !== null ? formatEuro(r.price) : "No disponible"}</td>
                <td className="px-4 py-3">{r.surface ?? "No disponible"}</td>
                <td className="px-4 py-3">{r.bedrooms ?? "No disponible"}</td>
                <td className="px-4 py-3">{r.pricePerM2 !== null ? `${r.pricePerM2} €/m²` : "No disponible"}</td>
                <td className="px-4 py-3 font-medium">{formatEuro(r.housingCost)}</td>
                <td className="px-4 py-3">{r.percentHousing.toFixed(1)}%</td>
                <td className="px-4 py-3">{formatEuro(r.remainingMoney)}</td>
                <td className="px-4 py-3">{formatEuro(r.initialTotal)}</td>
                <td className="px-4 py-3">
                  {r.price !== null ? (
                    <ViabilityBadge rating={r.rating} size="sm" />
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      Faltan datos
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-slate-400 dark:text-slate-600">
                  Selecciona al menos una vivienda para comparar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
