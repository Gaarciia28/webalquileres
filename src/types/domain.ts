/**
 * String-literal domain types backing the plain-string DB columns
 * (see prisma/schema.prisma for why these aren't native enums).
 */

export const PROPERTY_SOURCES = [
  "IDEALISTA",
  "FOTOCASA",
  "HABITACLIA",
  "PISOS_COM",
  "YAENCONTRE",
  "OTRA",
] as const;
export type PropertySource = (typeof PROPERTY_SOURCES)[number];

export const IMPORT_STATUSES = ["SUCCESS", "PARTIAL", "FAILED", "MANUAL"] as const;
export type ImportStatus = (typeof IMPORT_STATUSES)[number];

export const EXPENSE_CATEGORIES = [
  "VIVIENDA",
  "TRANSPORTE",
  "ALIMENTACION",
  "SUSCRIPCIONES",
  "OTROS",
] as const;
export type ExpenseCategoryKey = (typeof EXPENSE_CATEGORIES)[number];
