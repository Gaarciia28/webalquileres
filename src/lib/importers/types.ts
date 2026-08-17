import type { PropertySource } from "@/types/domain";

/**
 * Normalized shape every importer/adapter must return, regardless of source site.
 * Unknown fields are `null` (never guessed) so the UI can show "No disponible".
 */
export interface NormalizedProperty {
  title: string | null;
  price: number | null;
  pricePerM2: number | null;
  address: string | null;
  municipality: string | null;
  province: string | null;
  surface: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floor: string | null;
  hasElevator: boolean | null;
  hasTerrace: boolean | null;
  hasBalcony: boolean | null;
  hasGarage: boolean | null;
  hasStorageRoom: boolean | null;
  hasPool: boolean | null;
  hasGarden: boolean | null;
  hasAC: boolean | null;
  hasHeating: boolean | null;
  furnished: boolean | null;
  petsAllowed: boolean | null;
  communityFees: number | null;
  deposit: number | null;
  listingDate: string | null;
  description: string | null;
  images: string[];
  features: string[];
  source: PropertySource;
  originalUrl: string;
}

export function emptyNormalizedProperty(
  source: PropertySource,
  originalUrl: string
): NormalizedProperty {
  return {
    title: null,
    price: null,
    pricePerM2: null,
    address: null,
    municipality: null,
    province: null,
    surface: null,
    bedrooms: null,
    bathrooms: null,
    floor: null,
    hasElevator: null,
    hasTerrace: null,
    hasBalcony: null,
    hasGarage: null,
    hasStorageRoom: null,
    hasPool: null,
    hasGarden: null,
    hasAC: null,
    hasHeating: null,
    furnished: null,
    petsAllowed: null,
    communityFees: null,
    deposit: null,
    listingDate: null,
    description: null,
    images: [],
    features: [],
    source,
    originalUrl,
  };
}

export type ImportStatusResult = "SUCCESS" | "PARTIAL" | "FAILED";

export interface ImportResult {
  status: ImportStatusResult;
  data: NormalizedProperty;
  /** Field names that were successfully populated (non-null). Used to decide SUCCESS vs PARTIAL. */
  fieldsFound: string[];
  /** Internal-only diagnostic, never shown verbatim to the end user. */
  debugMessage?: string;
}

/** Fields that materially matter for the "did we get useful data" decision. */
export const KEY_FIELDS: (keyof NormalizedProperty)[] = [
  "title",
  "price",
  "surface",
  "bedrooms",
  "address",
];

export interface PropertyImporter {
  source: PropertySource;
  canHandle(hostname: string): boolean;
  parse(html: string, url: string): ImportResult;
}
