"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Home,
  MapPin,
  Pencil,
  Trash2,
  Loader2,
  BedDouble,
  Bath,
  Ruler,
} from "lucide-react";
import type { ViabilityResult } from "@/types/finance";
import type { PropertyClient } from "@/types/property";
import { ViabilityBadge } from "./ViabilityBadge";
import { formatEuro } from "@/lib/services/financialCalculator";
import { useToast } from "./ToastProvider";
import { PropertyEditModal } from "./PropertyEditModal";

const SOURCE_LABELS: Record<string, string> = {
  IDEALISTA: "Idealista",
  FOTOCASA: "Fotocasa",
  HABITACLIA: "Habitaclia",
  PISOS_COM: "pisos.com",
  YAENCONTRE: "Yaencontre",
  OTRA: "Otra web",
};

const IMPORT_STATUS_NOTE: Record<string, string> = {
  FAILED: "No hemos podido obtener todos los datos automaticamente. Puedes introducirlos manualmente.",
  PARTIAL: "Solo hemos podido obtener parte de los datos automaticamente. Revisa y completa lo que falte.",
};

function na(value: string | number | null | undefined, suffix = ""): string {
  if (value === null || value === undefined || value === "") return "No disponible";
  return `${value}${suffix}`;
}

function featureLabel(value: boolean | null): string {
  if (value === null) return "No disponible";
  return value ? "Si" : "No";
}

export type PropertyWithRelations = PropertyClient;

export function PropertyCard({
  property,
  viability,
  initialTotal,
  recommendation,
  selected,
  onToggleSelect,
}: {
  property: PropertyWithRelations;
  viability: ViabilityResult;
  initialTotal: number;
  recommendation: { title: string; body: string };
  selected?: boolean;
  onToggleSelect?: (id: string, checked: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const supplies = property.expenses;
  const images = property.images;
  const features = property.features;
  const hasPrice = property.price !== null;
  const suppliesTotal = viability.housingCost - (property.price ?? 0);

  async function handleDelete() {
    if (!confirm(`Eliminar "${property.title ?? "esta vivienda"}"? Esta accion no se puede deshacer.`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/properties/${property.id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        showToast(body.error ?? "No se ha podido eliminar la vivienda.", "error");
        return;
      }
      showToast("Vivienda eliminada.", "success");
      router.refresh();
    } catch {
      showToast("No se ha podido eliminar la vivienda.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <div className="sm:w-56 shrink-0 bg-slate-100 flex items-center justify-center h-40 sm:h-auto dark:bg-slate-800">
          {images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[0]} alt={property.title ?? "Foto de la vivienda"} className="h-full w-full object-cover" />
          ) : (
            <Home className="h-10 w-10 text-slate-300 dark:text-slate-600" aria-hidden />
          )}
        </div>

        <div className="flex-1 p-4 sm:p-5 flex flex-col gap-3 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {onToggleSelect && (
                <label className="inline-flex items-center gap-2 text-xs text-slate-500 mb-1 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={!!selected}
                    onChange={(e) => onToggleSelect(property.id, e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-600 dark:bg-slate-900"
                  />
                  Seleccionar para comparar
                </label>
              )}
              <h3 className="font-semibold text-slate-900 truncate dark:text-slate-100" title={property.title ?? undefined}>
                {property.title ?? "Vivienda sin titulo"}
              </h3>
              <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5" />
                {na(property.municipality ?? property.address)}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 dark:text-slate-500">{SOURCE_LABELS[property.source] ?? property.source}</p>
            </div>
            {hasPrice ? (
              <ViabilityBadge rating={viability.rating} />
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                Faltan datos
              </span>
            )}
          </div>

          {(property.importStatus === "FAILED" || property.importStatus === "PARTIAL") && (
            <p className="text-xs rounded-lg bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
              {IMPORT_STATUS_NOTE[property.importStatus]}
            </p>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              💰 {property.price !== null ? formatEuro(property.price) + "/mes" : "No disponible"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Ruler className="h-4 w-4 text-slate-400 dark:text-slate-500" /> {na(property.surface, " m²")}
            </span>
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-4 w-4 text-slate-400 dark:text-slate-500" /> {na(property.bedrooms)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Bath className="h-4 w-4 text-slate-400 dark:text-slate-500" /> {na(property.bathrooms)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm dark:bg-slate-800/60 dark:border-slate-700">
            <p className="font-medium text-slate-700 mb-1.5 dark:text-slate-300">Coste mensual estimado</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-600 dark:text-slate-400">
              <span>Alquiler</span>
              <span className="text-right">{formatEuro(property.price ?? 0)}</span>
              {supplies && (
                <>
                  <span>Suministros y comunidad</span>
                  <span className="text-right">{formatEuro(suppliesTotal)}</span>
                </>
              )}
            </div>
            <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between font-semibold text-slate-900 dark:border-slate-700 dark:text-slate-100">
              <span>Coste total estimado</span>
              <span>{hasPrice ? `${formatEuro(viability.housingCost)}/mes` : "No disponible"}</span>
            </div>
          </div>

          <div className="text-sm">
            {hasPrice ? (
              <>
                <p className="text-slate-600 dark:text-slate-400">
                  Ingresos netos conjuntos: <strong>{formatEuro(viability.totalIncome)}</strong> · Porcentaje
                  destinado a vivienda: <strong>{viability.percentHousing.toFixed(1)}%</strong>
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  <span className="font-medium">{recommendation.title}</span> {recommendation.body}
                </p>
              </>
            ) : (
              <p className="text-slate-500 italic dark:text-slate-400">
                Completa el precio mensual para poder calcular la viabilidad economica de esta vivienda.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Pencil className="h-3.5 w-3.5" /> Editar
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Eliminar
            </button>
            <a
              href={property.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Ver anuncio original
            </a>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              {expanded ? (
                <>
                  Menos detalles <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Mas detalles <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 p-4 sm:p-5 bg-slate-50/60 grid gap-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
          <div className="text-sm space-y-1.5">
            <h4 className="font-semibold text-slate-800 mb-1 dark:text-slate-200">Detalles de la vivienda</h4>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Direccion:</span> {na(property.address)}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Municipio:</span> {na(property.municipality)}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Provincia:</span> {na(property.province)}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Planta:</span> {na(property.floor)}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Precio por m²:</span> {na(property.pricePerM2, " €/m²")}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Gastos de comunidad:</span> {na(property.communityFees, " €")}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Fianza:</span> {na(property.deposit, " €")}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Amueblado:</span> {featureLabel(property.furnished)}
            </p>
            <p>
              <span className="text-slate-500 dark:text-slate-400">Mascotas permitidas:</span> {featureLabel(property.petsAllowed)}
            </p>
          </div>

          <div className="text-sm space-y-1.5">
            <h4 className="font-semibold text-slate-800 mb-1 dark:text-slate-200">Caracteristicas</h4>
            <div className="grid grid-cols-2 gap-1">
              <span>Ascensor: {featureLabel(property.hasElevator)}</span>
              <span>Terraza: {featureLabel(property.hasTerrace)}</span>
              <span>Balcon: {featureLabel(property.hasBalcony)}</span>
              <span>Garaje: {featureLabel(property.hasGarage)}</span>
              <span>Trastero: {featureLabel(property.hasStorageRoom)}</span>
              <span>Piscina: {featureLabel(property.hasPool)}</span>
              <span>Jardin: {featureLabel(property.hasGarden)}</span>
              <span>Aire acondicionado: {featureLabel(property.hasAC)}</span>
              <span>Calefaccion: {featureLabel(property.hasHeating)}</span>
            </div>
            {features.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {features.map((f, i) => (
                  <span key={i} className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="text-sm sm:col-span-2">
            <h4 className="font-semibold text-slate-800 mb-1 dark:text-slate-200">Descripcion</h4>
            <p className="text-slate-600 whitespace-pre-line dark:text-slate-400">{property.description ?? "No disponible"}</p>
          </div>

          <div className="text-sm sm:col-span-2 rounded-xl bg-white border border-slate-200 p-3 dark:bg-slate-900 dark:border-slate-700">
            <h4 className="font-semibold text-slate-800 mb-2 dark:text-slate-200">Dinero necesario para entrar</h4>
            <p className="font-semibold text-slate-900 dark:text-slate-100">Total inicial: {formatEuro(initialTotal)}</p>
          </div>
        </div>
      )}

      {editing && <PropertyEditModal property={property} onClose={() => setEditing(false)} />}
    </div>
  );
}
