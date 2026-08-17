import type { ExpenseCategoryKey } from "./domain";
export type { ExpenseCategoryKey } from "./domain";

export interface HouseholdData {
  incomePerson1: number;
  incomePerson1Name: string;
  incomePerson2: number;
  incomePerson2Name: string;
  minSavingsDesired: number;
  emergencyFundGoal: number;
}

export interface FinancialConfigData {
  viableMaxPercent: number;
  adjustedMaxPercent: number;
  minComfortableRemaining: number;
  minAcceptableRemaining: number;
  estimatedMonthlyUtilities: number;
}

export interface ExpenseData {
  category: ExpenseCategoryKey;
  amount: number;
  recurring: boolean;
}

export interface PropertyExpensesData {
  electricity: number;
  water: number;
  gas: number;
  heating: number;
  internet: number;
  community: number;
  insurance: number;
  other: number;
}

export interface PropertyInitialCostsData {
  firstMonth: number;
  deposit: number;
  agencyFees: number;
  moving: number;
  utilitiesSetup: number;
  furniture: number;
  other: number;
}

export type ViabilityRating = "VIABLE" | "AJUSTADO" | "NO_RECOMENDABLE";

export interface HousingCostBreakdown {
  rent: number;
  supplies: number;
  totalHousingCost: number;
}

export interface ViabilityResult {
  totalIncome: number;
  householdExpensesExcludingHousing: number;
  housingCost: number;
  totalExpenses: number;
  remainingMoney: number;
  percentHousing: number;
  percentTotalExpenses: number;
  savingsPotential: number;
  rating: ViabilityRating;
}

export interface RecommendedRentResult {
  totalIncome: number;
  expensesExcludingHousing: number;
  minSavingsDesired: number;
  availableForHousing: number;
  estimatedUtilities: number;
  maxRecommendedRent: number;
}

export interface EmergencyFundResult {
  goal: number;
  monthlySavings: number;
  monthsToReach: number | null;
}

export interface InitialMoneyNeeded {
  breakdown: PropertyInitialCostsData;
  total: number;
}
