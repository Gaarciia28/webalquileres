import type {
  EmergencyFundResult,
  ExpenseData,
  FinancialConfigData,
  HouseholdData,
  HousingCostBreakdown,
  InitialMoneyNeeded,
  PropertyExpensesData,
  PropertyInitialCostsData,
  RecommendedRentResult,
  ViabilityRating,
  ViabilityResult,
} from "@/types/finance";

/**
 * All financial math lives here as pure functions so it can be unit-tested
 * and reused identically by the API (viability badges), the dashboard
 * indicators, the comparator, and the Excel exporter's formula generation.
 */

export function totalIncome(household: HouseholdData): number {
  return round2(household.incomePerson1 + household.incomePerson2);
}

export function housingCostBreakdown(
  rent: number,
  supplies: PropertyExpensesData
): HousingCostBreakdown {
  const suppliesTotal = round2(
    supplies.electricity +
      supplies.water +
      supplies.gas +
      supplies.heating +
      supplies.internet +
      supplies.community +
      supplies.insurance +
      supplies.other
  );
  return {
    rent: round2(rent),
    supplies: suppliesTotal,
    totalHousingCost: round2(rent + suppliesTotal),
  };
}

/** Sums recurring household expenses, optionally excluding one category. */
export function sumExpenses(
  expenses: ExpenseData[],
  options: { excludeCategory?: ExpenseData["category"]; onlyRecurring?: boolean } = {}
): number {
  const { excludeCategory, onlyRecurring = true } = options;
  return round2(
    expenses
      .filter((e) => (onlyRecurring ? e.recurring : true))
      .filter((e) => (excludeCategory ? e.category !== excludeCategory : true))
      .reduce((sum, e) => sum + e.amount, 0)
  );
}

export function evaluateViability(params: {
  household: HouseholdData;
  config: FinancialConfigData;
  householdExpenses: ExpenseData[];
  rent: number;
  propertySupplies: PropertyExpensesData;
}): ViabilityResult {
  const { household, config, householdExpenses, rent, propertySupplies } = params;

  const income = totalIncome(household);
  const housing = housingCostBreakdown(rent, propertySupplies);
  const expensesExcludingHousing = sumExpenses(householdExpenses, {
    excludeCategory: "VIVIENDA",
  });

  const totalExpenses = round2(expensesExcludingHousing + housing.totalHousingCost);
  const remainingMoney = round2(income - totalExpenses);
  const percentHousing = income > 0 ? round2((housing.totalHousingCost / income) * 100) : 0;
  const percentTotalExpenses = income > 0 ? round2((totalExpenses / income) * 100) : 0;
  const savingsPotential = remainingMoney;

  const rating = rateViability({
    percentHousing,
    remainingMoney,
    config,
  });

  return {
    totalIncome: income,
    householdExpensesExcludingHousing: expensesExcludingHousing,
    housingCost: housing.totalHousingCost,
    totalExpenses,
    remainingMoney,
    percentHousing,
    percentTotalExpenses,
    savingsPotential,
    rating,
  };
}

function rateViability(params: {
  percentHousing: number;
  remainingMoney: number;
  config: FinancialConfigData;
}): ViabilityRating {
  const { percentHousing, remainingMoney, config } = params;

  if (
    remainingMoney < 0 ||
    percentHousing > config.adjustedMaxPercent ||
    remainingMoney < config.minAcceptableRemaining
  ) {
    return "NO_RECOMENDABLE";
  }

  if (percentHousing <= config.viableMaxPercent && remainingMoney >= config.minComfortableRemaining) {
    return "VIABLE";
  }

  return "AJUSTADO";
}

export function recommendedMaxRent(params: {
  household: HouseholdData;
  config: FinancialConfigData;
  householdExpenses: ExpenseData[];
}): RecommendedRentResult {
  const { household, config, householdExpenses } = params;
  const income = totalIncome(household);
  const expensesExcludingHousing = sumExpenses(householdExpenses, {
    excludeCategory: "VIVIENDA",
  });
  const availableForHousing = round2(
    income - expensesExcludingHousing - household.minSavingsDesired
  );
  const maxRecommendedRent = round2(
    Math.max(0, availableForHousing - config.estimatedMonthlyUtilities)
  );

  return {
    totalIncome: income,
    expensesExcludingHousing,
    minSavingsDesired: household.minSavingsDesired,
    availableForHousing,
    estimatedUtilities: config.estimatedMonthlyUtilities,
    maxRecommendedRent,
  };
}

export function emergencyFundProjection(params: {
  household: HouseholdData;
  monthlySavings: number;
}): EmergencyFundResult {
  const { household, monthlySavings } = params;
  const goal = household.emergencyFundGoal;
  const monthsToReach = monthlySavings > 0 ? Math.ceil(goal / monthlySavings) : null;
  return { goal, monthlySavings, monthsToReach };
}

export function initialMoneyNeeded(costs: PropertyInitialCostsData): InitialMoneyNeeded {
  const total = round2(
    costs.firstMonth +
      costs.deposit +
      costs.agencyFees +
      costs.moving +
      costs.utilitiesSetup +
      costs.furniture +
      costs.other
  );
  return { breakdown: costs, total };
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const RATING_LABELS: Record<ViabilityRating, string> = {
  VIABLE: "Viable",
  AJUSTADO: "Ajustado",
  NO_RECOMENDABLE: "No recomendable",
};

export const RATING_EMOJI: Record<ViabilityRating, string> = {
  VIABLE: "🟢",
  AJUSTADO: "🟡",
  NO_RECOMENDABLE: "🔴",
};

export function recommendationText(result: ViabilityResult): { title: string; body: string } {
  const pct = result.percentHousing.toFixed(0);
  const remaining = formatEuro(result.remainingMoney);

  if (result.rating === "VIABLE") {
    return {
      title: "🟢 MUY BUENA OPCIÓN",
      body: `El coste estimado de esta vivienda representa el ${pct}% de vuestros ingresos y permite mantener aproximadamente ${remaining} de ahorro mensual.`,
    };
  }
  if (result.rating === "AJUSTADO") {
    return {
      title: "🟡 OPCIÓN AJUSTADA",
      body: `El coste estimado representa el ${pct}% de vuestros ingresos. Podéis asumir el alquiler, pero el margen mensual de ahorro sería reducido (${remaining}).`,
    };
  }
  return {
    title: "🔴 NO RECOMENDADA",
    body: `El coste estimado representa el ${pct}% de vuestros ingresos y dejaría un margen mensual insuficiente (${remaining}).`,
  };
}

export function formatEuro(value: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
