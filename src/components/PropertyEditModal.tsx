"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import { useToast } from "./ToastProvider";
import type { PropertyWithRelations } from "./PropertyCard";

type TriState = "" | "true" | "false";

interface FormState {
  title: string;
  url: string;
  source: string;
  price: string;
  address: string;
  municipality: string;
  province: string;
  surface: string;
  bedrooms: string;
  bathrooms: string;
  floor: string;
  communityFees: string;
  deposit: string;
  description: string;
  features: string;
  hasElevator: TriState;
  hasTerrace: TriState;
  hasBalcony: TriState;
  hasGarage: TriState;
  hasStorageRoom: TriState;
  hasPool: TriState;
  hasGarden: TriState;
  hasAC: TriState;
  hasHeating: TriState;
  furnished: TriState;
  petsAllowed: TriState;
  electricity: string;
  water: string;
  gas: string;
  heating: string;
  internet: string;
  community: string;
  insurance: string;
  other: string;
  firstMonth: string;
  depositInitial: string;
  agencyFees: string;
  moving: string;
  utilitiesSetup: string;
  furniture: string;
  otherInitial: string;
}

const SOURCE_OPTIONS = [
  ["IDEALISTA", "Idealista"],
  ["FOTOCASA", "Fotocasa"],
  ["HABITACLIA", "Habitaclia"],
  ["PISOS_COM", "pisos.com"],
  ["YAENCONTRE", "Yaencontre"],
  ["OTRA", "Otra web"],
] as const;

function toStr(value: number | null): string {
  return value === null || value === undefined ? "" : String(value);
}

function toTri(value: boolean | null): TriState {
  if (value === null) return "";
  return value ? "true" : "false";
}

function fromTri(value: TriState): boolean | null {
  if (value === "") return null;
  return value === "true";
}

function toNumOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function toNum(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function initFormState(p: PropertyWithRelations): FormState {
  return {
    title: p.title ?? "",
    url: p.url,
    source: p.source,
    price: toStr(p.price),
    address: p.address ?? "",
    municipality: p.municipality ?? "",
    province: p.province ?? "",
    surface: toStr(p.surface),
    bedrooms: toStr(p.bedrooms),
    bathrooms: toStr(p.bathrooms),
    floor: p.floor ?? "",
    communityFees: toStr(p.communityFees),
    deposit: toStr(p.deposit),
    description: p.description ?? "",
    features: p.features.join(", "),
    hasElevator: toTri(p.hasElevator),
    hasTerrace: toTri(p.hasTerrace),
    hasBalcony: toTri(p.hasBalcony),
    hasGarage: toTri(p.hasGarage),
    hasStorageRoom: toTri(p.hasStorageRoom),
    hasPool: toTri(p.hasPool),
    hasGarden: toTri(p.hasGarden),
    hasAC: toTri(p.hasAC),
    hasHeating: toTri(p.hasHeating),
    furnished: toTri(p.furnished),
    petsAllowed: toTri(p.petsAllowed),
    electricity: String(p.expenses?.electricity ?? 0),
    water: String(p.expenses?.water ?? 0),
    gas: String(p.expenses?.gas ?? 0),
    heating: String(p.expenses?.heating ?? 0),
    internet: String(p.expenses?.internet ?? 0),
    community: String(p.expenses?.community ?? 0),
    insurance: String(p.expenses?.insurance ?? 0),
    other: String(p.expenses?.other ?? 0),
    firstMonth: String(p.initialCosts?.firstMonth ?? 0),
    depositInitial: String(p.initialCosts?.deposit ?? 0),
    agencyFees: String(p.initialCosts?.agencyFees ?? 0),
    moving: String(p.initialCosts?.moving ?? 0),
    utilitiesSetup: String(p.initialCosts?.utilitiesSetup ?? 0),
    furniture: String(p.initialCosts?.furniture ?? 0),
    otherInitial: String(p.initialCosts?.other ?? 0),
  };
}

function TriSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: TriState;
  onChange: (v: TriState) => void;
}) {
  return (
    <label className="text-sm">
      <span className="block text-slate-600 mb-1 dark:text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as TriState)}
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <option value="">No disponible</option>
        <option value="true">Si</option>
        <option value="false">No</option>
      </select>
    </label>
  );
}

function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="text-sm">
      <span className="block text-slate-600 mb-1 dark:text-slate-400">{label}</span>
      <input
        type="number"
        step="0.01"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="text-sm">
      <span className="block text-slate-600 mb-1 dark:text-slate-400">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </label>
  );
}

export function PropertyEditModal({
  property,
  onClose,
}: {
  property: PropertyWithRelations;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => initFormState(property));
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title || null,
        url: form.url,
        source: form.source,
        price: toNumOrNull(form.price),
        address: form.address || null,
        municipality: form.municipality || null,
        province: form.province || null,
        surface: toNumOrNull(form.surface),
        bedrooms: form.bedrooms.trim() === "" ? null : Math.round(toNum(form.bedrooms)),
        bathrooms: form.bathrooms.trim() === "" ? null : Math.round(toNum(form.bathrooms)),
        floor: form.floor || null,
        communityFees: toNumOrNull(form.communityFees),
        deposit: toNumOrNull(form.deposit),
        description: form.description || null,
        features: form.features
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
        hasElevator: fromTri(form.hasElevator),
        hasTerrace: fromTri(form.hasTerrace),
        hasBalcony: fromTri(form.hasBalcony),
        hasGarage: fromTri(form.hasGarage),
        hasStorageRoom: fromTri(form.hasStorageRoom),
        hasPool: fromTri(form.hasPool),
        hasGarden: fromTri(form.hasGarden),
        hasAC: fromTri(form.hasAC),
        hasHeating: fromTri(form.hasHeating),
        furnished: fromTri(form.furnished),
        petsAllowed: fromTri(form.petsAllowed),
        expenses: {
          electricity: toNum(form.electricity),
          water: toNum(form.water),
          gas: toNum(form.gas),
          heating: toNum(form.heating),
          internet: toNum(form.internet),
          community: toNum(form.community),
          insurance: toNum(form.insurance),
          other: toNum(form.other),
        },
        initialCosts: {
          firstMonth: toNum(form.firstMonth),
          deposit: toNum(form.depositInitial),
          agencyFees: toNum(form.agencyFees),
          moving: toNum(form.moving),
          utilitiesSetup: toNum(form.utilitiesSetup),
          furniture: toNum(form.furniture),
          other: toNum(form.otherInitial),
        },
      };

      const res = await fetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se han podido guardar los cambios.", "error");
        return;
      }
      showToast("Vivienda actualizada.", "success");
      router.refresh();
      onClose();
    } catch {
      showToast("No se han podido guardar los cambios.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden dark:bg-slate-900 dark:shadow-black/50">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Editar vivienda</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 flex-1 space-y-6">
          <section className="grid sm:grid-cols-2 gap-3">
            <TextField label="Titulo" value={form.title} onChange={(v) => set("title", v)} />
            <label className="text-sm">
              <span className="block text-slate-600 mb-1 dark:text-slate-400">Fuente</span>
              <select
                value={form.source}
                onChange={(e) => set("source", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {SOURCE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <TextField label="URL del anuncio" value={form.url} onChange={(v) => set("url", v)} />
            <NumField label="Precio mensual (EUR)" value={form.price} onChange={(v) => set("price", v)} />
            <TextField label="Direccion" value={form.address} onChange={(v) => set("address", v)} />
            <TextField label="Municipio" value={form.municipality} onChange={(v) => set("municipality", v)} />
            <TextField label="Provincia" value={form.province} onChange={(v) => set("province", v)} />
            <TextField label="Planta" value={form.floor} onChange={(v) => set("floor", v)} />
            <NumField label="Superficie (m²)" value={form.surface} onChange={(v) => set("surface", v)} />
            <NumField label="Habitaciones" value={form.bedrooms} onChange={(v) => set("bedrooms", v)} />
            <NumField label="Banos" value={form.bathrooms} onChange={(v) => set("bathrooms", v)} />
            <NumField label="Gastos de comunidad (EUR)" value={form.communityFees} onChange={(v) => set("communityFees", v)} />
            <NumField label="Fianza (EUR)" value={form.deposit} onChange={(v) => set("deposit", v)} />
          </section>

          <section>
            <h3 className="font-medium text-slate-800 mb-2 dark:text-slate-200">Caracteristicas</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <TriSelect label="Ascensor" value={form.hasElevator} onChange={(v) => set("hasElevator", v)} />
              <TriSelect label="Terraza" value={form.hasTerrace} onChange={(v) => set("hasTerrace", v)} />
              <TriSelect label="Balcon" value={form.hasBalcony} onChange={(v) => set("hasBalcony", v)} />
              <TriSelect label="Garaje" value={form.hasGarage} onChange={(v) => set("hasGarage", v)} />
              <TriSelect label="Trastero" value={form.hasStorageRoom} onChange={(v) => set("hasStorageRoom", v)} />
              <TriSelect label="Piscina" value={form.hasPool} onChange={(v) => set("hasPool", v)} />
              <TriSelect label="Jardin" value={form.hasGarden} onChange={(v) => set("hasGarden", v)} />
              <TriSelect label="Aire acondicionado" value={form.hasAC} onChange={(v) => set("hasAC", v)} />
              <TriSelect label="Calefaccion" value={form.hasHeating} onChange={(v) => set("hasHeating", v)} />
              <TriSelect label="Amueblado" value={form.furnished} onChange={(v) => set("furnished", v)} />
              <TriSelect label="Mascotas permitidas" value={form.petsAllowed} onChange={(v) => set("petsAllowed", v)} />
            </div>
          </section>

          <section>
            <h3 className="font-medium text-slate-800 mb-2 dark:text-slate-200">Gastos mensuales de la vivienda</h3>
            <div className="grid sm:grid-cols-4 gap-3">
              <NumField label="Electricidad" value={form.electricity} onChange={(v) => set("electricity", v)} />
              <NumField label="Agua" value={form.water} onChange={(v) => set("water", v)} />
              <NumField label="Gas" value={form.gas} onChange={(v) => set("gas", v)} />
              <NumField label="Calefaccion" value={form.heating} onChange={(v) => set("heating", v)} />
              <NumField label="Internet" value={form.internet} onChange={(v) => set("internet", v)} />
              <NumField label="Comunidad" value={form.community} onChange={(v) => set("community", v)} />
              <NumField label="Seguro de hogar" value={form.insurance} onChange={(v) => set("insurance", v)} />
              <NumField label="Otros" value={form.other} onChange={(v) => set("other", v)} />
            </div>
          </section>

          <section>
            <h3 className="font-medium text-slate-800 mb-2 dark:text-slate-200">Costes iniciales</h3>
            <div className="grid sm:grid-cols-4 gap-3">
              <NumField label="Primer mes" value={form.firstMonth} onChange={(v) => set("firstMonth", v)} />
              <NumField label="Fianza" value={form.depositInitial} onChange={(v) => set("depositInitial", v)} />
              <NumField label="Honorarios agencia" value={form.agencyFees} onChange={(v) => set("agencyFees", v)} />
              <NumField label="Mudanza" value={form.moving} onChange={(v) => set("moving", v)} />
              <NumField label="Altas de suministros" value={form.utilitiesSetup} onChange={(v) => set("utilitiesSetup", v)} />
              <NumField label="Muebles" value={form.furniture} onChange={(v) => set("furniture", v)} />
              <NumField label="Otros gastos iniciales" value={form.otherInitial} onChange={(v) => set("otherInitial", v)} />
            </div>
          </section>

          <section>
            <label className="text-sm block">
              <span className="block text-slate-600 mb-1 dark:text-slate-400">Caracteristicas adicionales (separadas por comas)</span>
              <input
                type="text"
                value={form.features}
                onChange={(e) => set("features", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="text-sm block mt-3">
              <span className="block text-slate-600 mb-1 dark:text-slate-400">Descripcion</span>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </label>
          </section>
        </form>

        <div className="border-t border-slate-200 px-5 py-3 flex justify-end gap-2 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}
