"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "./ToastProvider";

export function AddPropertyForm() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/properties/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(body.error ?? "No hemos podido anadir la vivienda.", "error");
        return;
      }
      showToast(body.message ?? "Anuncio anadido correctamente.", body.importStatus === "SUCCESS" ? "success" : "info");
      setUrl("");
      router.refresh();
    } catch {
      showToast("No hemos podido anadir la vivienda. Intentalo de nuevo.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-5 flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <label htmlFor="listing-url" className="block text-sm font-medium text-slate-700 mb-1 dark:text-slate-300">
          Pegar enlace del anuncio
        </label>
        <input
          id="listing-url"
          type="url"
          inputMode="url"
          placeholder="https://www.idealista.com/inmueble/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
          required
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="shrink-0 self-end inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed sm:min-w-[180px]"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Analizando anuncio...
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" /> Anadir vivienda
          </>
        )}
      </button>
    </form>
  );
}
