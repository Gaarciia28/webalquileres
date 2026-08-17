import type {
  Expense,
  FinancialConfig,
  Household,
  PropertyExpenses,
  PropertyInitialCosts,
} from "@prisma/client";
import type {
  ExpenseData,
  FinancialConfigData,
  HouseholdData,
  PropertyExpensesData,
  PropertyInitialCostsData,
} from "@/types/finance";
import type { ExpenseCategoryKey } from "@/types/domain";

export function toHouseholdData(h: Household): HouseholdData {
  return {
    incomePerson1: h.incomePerson1,
    incomePerson1Name: h.incomePerson1Name,
    incomePerson2: h.incomePerson2,
    incomePerson2Name: h.incomePerson2Name,
    minSavingsDesired: h.minSavingsDesired,
    emergencyFundGoal: h.emergencyFundGoal,
  };
}

export function toConfigData(c: FinancialConfig): FinancialConfigData {
  return {
    viableMaxPercent: c.viableMaxPercent,
    adjustedMaxPercent: c.adjustedMaxPercent,
    minComfortableRemaining: c.minComfortableRemaining,
    minAcceptableRemaining: c.minAcceptableRemaining,
    estimatedMonthlyUtilities: c.estimatedMonthlyUtilities,
  };
}

export function toExpenseData(e: Expense): ExpenseData {
  return { category: e.category as ExpenseCategoryKey, amount: e.amount, recurring: e.recurring };
}

const DEFAULT_SUPPLIES: PropertyExpensesData = {
  electricity: 70,
  water: 30,
  gas: 40,
  heating: 20,
  internet: 35,
  community: 0,
  insurance: 0,
  other: 0,
};

export function toPropertyExpensesData(e: PropertyExpenses | null): PropertyExpensesData {
  if (!e) return { ...DEFAULT_SUPPLIES };
  return {
    electricity: e.electricity,
    water: e.water,
    gas: e.gas,
    heating: e.heating,
    internet: e.internet,
    community: e.community,
    insurance: e.insurance,
    other: e.other,
  };
}

const DEFAULT_INITIAL_COSTS: PropertyInitialCostsData = {
  firstMonth: 0,
  deposit: 0,
  agencyFees: 0,
  moving: 0,
  utilitiesSetup: 0,
  furniture: 0,
  other: 0,
};

export function toPropertyInitialCostsData(
  c: PropertyInitialCosts | null
): PropertyInitialCostsData {
  if (!c) return { ...DEFAULT_INITIAL_COSTS };
  return {
    firstMonth: c.firstMonth,
    deposit: c.deposit,
    agencyFees: c.agencyFees,
    moving: c.moving,
    utilitiesSetup: c.utilitiesSetup,
    furniture: c.furniture,
    other: c.other,
  };
}

export const DEFAULT_SUPPLY_ESTIMATES = DEFAULT_SUPPLIES;
