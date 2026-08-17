import type {
  ExpenseData,
  FinancialConfigData,
  HouseholdData,
  PropertyExpensesData,
  PropertyInitialCostsData,
} from "./finance";

export interface ExportExpenseRow extends ExpenseData {
  id: string;
  name: string;
}

export interface ExportPropertyRow {
  id: string;
  title: string | null;
  url: string;
  source: string;
  price: number | null;
  municipality: string | null;
  province: string | null;
  address: string | null;
  surface: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  supplies: PropertyExpensesData;
  initialCosts: PropertyInitialCostsData;
}

export interface ExportData {
  household: HouseholdData;
  config: FinancialConfigData;
  householdExpenses: ExportExpenseRow[];
  properties: ExportPropertyRow[];
}
