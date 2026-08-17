import type { ExpenseData, FinancialConfigData, HouseholdData } from "@/types/finance";
import type { PropertyClient } from "@/types/property";
import {
  evaluateViability,
  initialMoneyNeeded,
  recommendationText,
} from "@/lib/services/financialCalculator";
import { toPropertyExpensesData, toPropertyInitialCostsData } from "@/lib/services/mappers";

export type PropertyWithRelations = PropertyClient;

export function buildPropertyViewModel(
  property: PropertyWithRelations,
  household: HouseholdData,
  config: FinancialConfigData,
  householdExpenses: ExpenseData[]
) {
  const supplies = toPropertyExpensesData(property.expenses);
  const initialCosts = toPropertyInitialCostsData(property.initialCosts);

  const viability = evaluateViability({
    household,
    config,
    householdExpenses,
    rent: property.price ?? 0,
    propertySupplies: supplies,
  });

  const initial = initialMoneyNeeded(initialCosts);
  const recommendation = recommendationText(viability);

  return { property, supplies, initialCosts, viability, initial, recommendation };
}

export type PropertyViewModel = ReturnType<typeof buildPropertyViewModel>;
