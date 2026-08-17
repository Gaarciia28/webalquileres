import { prisma } from "@/lib/prisma";
import type { Household, FinancialConfig } from "@prisma/client";

/**
 * This app manages a single household, so we lazily create (and reuse) the
 * one row rather than modeling multi-tenant auth the spec doesn't ask for.
 */
export async function getOrCreateHousehold(): Promise<Household & { financialConfig: FinancialConfig }> {
  const existing = await prisma.household.findFirst({ include: { financialConfig: true } });
  if (existing && existing.financialConfig) {
    return existing as Household & { financialConfig: FinancialConfig };
  }

  if (existing && !existing.financialConfig) {
    const config = await prisma.financialConfig.create({ data: { householdId: existing.id } });
    return { ...existing, financialConfig: config };
  }

  const created = await prisma.household.create({
    data: {
      financialConfig: { create: {} },
    },
    include: { financialConfig: true },
  });
  return created as Household & { financialConfig: FinancialConfig };
}
