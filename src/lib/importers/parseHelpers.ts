import type { CheerioAPI } from "cheerio";

/** Best-effort text/number extraction helpers shared by every site adapter. */

export function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Parses Spanish-formatted numbers like "1.234,56" or "950" into a float. */
function parseSpanishNumber(raw: string): number | null {
  const cleaned = raw.replace(/\./g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function extractPrice(text: string): number | null {
  const match = text.match(/(\d{1,3}(?:\.\d{3})*(?:,\d+)?)\s*€/);
  if (!match) return null;
  return parseSpanishNumber(match[1]);
}

export function extractSurface(text: string): number | null {
  const match = text.match(/(\d{1,4}(?:[.,]\d+)?)\s*m[²2]/i);
  if (!match) return null;
  return parseSpanishNumber(match[1]);
}

export function extractInt(text: string, keywordPattern: RegExp): number | null {
  const match = text.match(keywordPattern);
  if (!match) return null;
  const value = Number.parseInt(match[1], 10);
  return Number.isFinite(value) ? value : null;
}

export function extractBedrooms(text: string): number | null {
  return extractInt(text, /(\d{1,2})\s*(?:habitaci[oó]n(?:es)?|dormitorio(?:s)?|hab\.)/i);
}

export function extractBathrooms(text: string): number | null {
  return extractInt(text, /(\d{1,2})\s*ba[ñn]o(?:s)?/i);
}

type BoolResult = boolean | null;

export function detectBooleanFeature(
  text: string,
  positiveKeywords: string[],
  negativeKeywords: string[] = []
): BoolResult {
  const lower = text.toLowerCase();
  for (const neg of negativeKeywords) {
    if (lower.includes(neg.toLowerCase())) return false;
  }
  for (const pos of positiveKeywords) {
    if (lower.includes(pos.toLowerCase())) return true;
  }
  return null;
}

export interface JsonLdListing {
  name?: string;
  description?: string;
  image?: string | string[];
  price?: string | number;
  priceCurrency?: string;
  address?: {
    addressLocality?: string;
    addressRegion?: string;
    streetAddress?: string;
  };
  numberOfRooms?: string | number;
  numberOfBathroomsTotal?: string | number;
  floorSize?: { value?: string | number };
  [key: string]: unknown;
}

/** Extracts and flattens all schema.org JSON-LD blocks found in the page. */
export function extractJsonLd($: CheerioAPI): JsonLdListing[] {
  const results: JsonLdListing[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item === "object") {
          if (Array.isArray(item["@graph"])) {
            results.push(...(item["@graph"] as JsonLdListing[]));
          } else {
            results.push(item as JsonLdListing);
          }
        }
      }
    } catch {
      // Malformed JSON-LD is common in the wild; ignore and move on.
    }
  });
  return results;
}

export function extractOpenGraph($: CheerioAPI): {
  title: string | null;
  description: string | null;
  images: string[];
} {
  const title = $('meta[property="og:title"]').attr("content") ?? null;
  const description = $('meta[property="og:description"]').attr("content") ?? null;
  const images: string[] = [];
  $('meta[property="og:image"]').each((_, el) => {
    const content = $(el).attr("content");
    if (content) images.push(content);
  });
  return { title, description, images };
}
