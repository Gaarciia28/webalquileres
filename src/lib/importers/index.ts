import { detectImporter } from "./adapters";
import { normalizedPropertyStub } from "./genericParse";
import { isValidHttpUrl, safeFetchHtml, SafeFetchError } from "../services/safeFetch";
import type { ImportResult } from "./types";

export { detectImporter } from "./adapters";
export type { ImportResult, NormalizedProperty } from "./types";

/**
 * PropertyImporter facade: fetches the URL safely and hands the HTML to the
 * matching source adapter. Never throws for expected failure modes (bad URL,
 * blocked host, timeout, anti-bot walls) — callers get a FAILED ImportResult
 * with a user-safe status instead, so the UI can offer manual entry.
 */
export async function importPropertyFromUrl(rawUrl: string): Promise<ImportResult> {
  const url = isValidHttpUrl(rawUrl);
  if (!url) {
    return {
      status: "FAILED",
      data: normalizedPropertyStub("OTRA", rawUrl),
      fieldsFound: [],
      debugMessage: "invalid_url",
    };
  }

  const importer = detectImporter(url.hostname);

  try {
    const { html, finalUrl } = await safeFetchHtml(url.toString());
    const result = importer.parse(html, finalUrl);
    return result;
  } catch (err) {
    const code = err instanceof SafeFetchError ? err.code : "UNKNOWN";
    return {
      status: "FAILED",
      data: normalizedPropertyStub(importer.source, url.toString()),
      fieldsFound: [],
      debugMessage: code,
    };
  }
}
