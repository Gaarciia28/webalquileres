import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Generic, user-safe error responses. Real error detail is logged server-side only. */

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleApiError(err: unknown, context: string) {
  if (err instanceof ZodError) {
    return jsonError("Datos invalidos. Revisa los campos e intentalo de nuevo.", 400, {
      fields: err.flatten().fieldErrors,
    });
  }
  console.error(`[api:${context}]`, err instanceof Error ? err.message : err);
  return jsonError("Ha ocurrido un error inesperado. Intentalo de nuevo en unos segundos.", 500);
}
