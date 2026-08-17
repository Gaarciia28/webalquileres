/** images/features are stored as JSON-encoded strings (see prisma/schema.prisma). */

export function parseJsonStringArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function serializeJsonStringArray(arr: string[] | undefined | null): string {
  return JSON.stringify(arr ?? []);
}
