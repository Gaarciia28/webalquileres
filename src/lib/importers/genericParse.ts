import * as cheerio from "cheerio";
import type { PropertySource } from "@/types/domain";
import {
  emptyNormalizedProperty,
  KEY_FIELDS,
  type ImportResult,
  type NormalizedProperty,
} from "./types";
import {
  collapseWhitespace,
  detectBooleanFeature,
  extractBathrooms,
  extractBedrooms,
  extractJsonLd,
  extractOpenGraph,
  extractPrice,
  extractSurface,
} from "./parseHelpers";

/**
 * Source-agnostic extraction: reads schema.org JSON-LD (when the site publishes it),
 * Open Graph meta tags (used by every major listings site for social sharing), and
 * falls back to regex heuristics over the visible text. This is what makes each
 * site-specific adapter useful even without maintaining brittle CSS selectors that
 * break the moment a site redesigns its markup.
 */
export function genericParse(
  html: string,
  url: string,
  source: PropertySource
): ImportResult {
  const data = emptyNormalizedProperty(source, url);
  const $ = cheerio.load(html);
  const bodyText = collapseWhitespace($("body").text());

  const jsonLdItems = extractJsonLd($);
  const listing = jsonLdItems.find((item) => {
    const type = (item as Record<string, unknown>)["@type"];
    const typeStr = Array.isArray(type) ? type.join(" ") : String(type ?? "");
    return /RealEstateListing|Product|Residence|Apartment|House|Offer/i.test(typeStr);
  });

  const og = extractOpenGraph($);

  data.title = (listing?.name as string) || og.title || $("title").text() || null;
  if (data.title) data.title = collapseWhitespace(data.title);

  data.description = (listing?.description as string) || og.description || null;
  if (data.description) data.description = collapseWhitespace(data.description);

  if (og.images.length > 0) data.images = og.images;

  // Price: JSON-LD offer price first, then regex over visible text.
  const rawPrice =
    (listing?.price as string | number | undefined) ??
    (listing?.["offers"] as { price?: string | number } | undefined)?.price;
  if (rawPrice !== undefined) {
    const num = typeof rawPrice === "number" ? rawPrice : Number.parseFloat(String(rawPrice));
    if (Number.isFinite(num) && num > 0) data.price = num;
  }
  if (data.price === null) {
    data.price = extractPrice(bodyText);
  }

  data.surface = extractSurface(bodyText);
  if (data.price !== null && data.surface) {
    data.pricePerM2 = Math.round((data.price / data.surface) * 100) / 100;
  }

  data.bedrooms = extractBedrooms(bodyText);
  data.bathrooms = extractBathrooms(bodyText);

  if (listing?.address) {
    data.address = listing.address.streetAddress ?? null;
    data.municipality = listing.address.addressLocality ?? null;
    data.province = listing.address.addressRegion ?? null;
  }

  data.hasElevator = detectBooleanFeature(
    bodyText,
    ["con ascensor", "ascensor: sí", "ascensor sí"],
    ["sin ascensor", "ascensor: no", "no dispone de ascensor"]
  );
  data.hasTerrace = detectBooleanFeature(bodyText, ["terraza"], ["sin terraza"]);
  data.hasBalcony = detectBooleanFeature(bodyText, ["balcón", "balcon"], ["sin balcón"]);
  data.hasGarage = detectBooleanFeature(
    bodyText,
    ["garaje", "plaza de parking", "plaza de garaje"],
    ["sin garaje", "sin plaza de garaje"]
  );
  data.hasStorageRoom = detectBooleanFeature(bodyText, ["trastero"], ["sin trastero"]);
  data.hasPool = detectBooleanFeature(bodyText, ["piscina"], ["sin piscina"]);
  data.hasGarden = detectBooleanFeature(bodyText, ["jardín", "jardin"], ["sin jardín"]);
  data.hasAC = detectBooleanFeature(
    bodyText,
    ["aire acondicionado"],
    ["sin aire acondicionado"]
  );
  data.hasHeating = detectBooleanFeature(bodyText, ["calefacción", "calefaccion"], [
    "sin calefacción",
  ]);
  data.furnished = detectBooleanFeature(
    bodyText,
    ["amueblado", "piso amueblado"],
    ["sin amueblar", "no amueblado"]
  );
  data.petsAllowed = detectBooleanFeature(
    bodyText,
    ["se admiten mascotas", "mascotas permitidas", "admite mascotas"],
    ["no se admiten mascotas", "mascotas no permitidas"]
  );

  const fieldsFound = KEY_FIELDS.filter(
    (field) => data[field] !== null && data[field] !== ""
  );

  const status =
    fieldsFound.length >= 4
      ? "SUCCESS"
      : fieldsFound.length > 0
        ? "PARTIAL"
        : "FAILED";

  return { status, data, fieldsFound };
}

export function normalizedPropertyStub(
  source: PropertySource,
  url: string
): NormalizedProperty {
  return emptyNormalizedProperty(source, url);
}
