import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { toConfigData, toExpenseData, toHouseholdData } from "@/lib/services/mappers";
import {
  formatEuro,
  recommendedMaxRent,
  sumExpenses,
} from "@/lib/services/financialCalculator";
import { buildPropertyViewModel } from "@/lib/propertyViewModel";
import { parseJsonStringArray } from "@/lib/services/jsonFields";
import { StatCard } from "@/components/StatCard";
import { AddPropertyForm } from "@/components/AddPropertyForm";
import { ExportExcelButton } from "@/components/ExportExcelButton";
import { PropertyCard } from "@/components/PropertyCard";
import { EconomySection } from "@/components/EconomySection";
import { ExpensesSection } from "@/components/ExpensesSection";
import { FinancialConfigSection } from "@/components/FinancialConfigSection";
import { EmergencyFundCard } from "@/components/EmergencyFundCard";
import { Disclaimer } from "@/components/Disclaimer";
import { Home } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const household = await getOrCreateHousehold();
  const [expenses, properties] = await Promise.all([
    prisma.expense.findMany({ where: { householdId: household.id }, orderBy: { createdAt: "asc" } }),
    prisma.property.findMany({
      include: { expenses: true, initialCosts: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const householdData = toHouseholdData(household);
  const configData = toConfigData(household.financialConfig);
  const expenseData = expenses.map(toExpenseData);

  const viewModels = properties.map((p) =>
    buildPropertyViewModel(
      { ...p, images: parseJsonStringArray(p.images), features: parseJsonStringArray(p.features) },
      householdData,
      configData,
      expenseData
    )
  );

  const totalIncome = householdData.incomePerson1 + householdData.incomePerson2;
  const currentTotalExpenses = sumExpenses(expenseData, { onlyRecurring: true });
  const availableSavings = totalIncome - currentTotalExpenses;
  const maxRent = recommendedMaxRent({ household: householdData, config: configData, householdExpenses: expenseData });
  const viableCount = viewModels.filter(
    (vm) => vm.property.price !== null && vm.viability.rating === "VIABLE"
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Mis pisos en alquiler</h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Anade anuncios inmobiliarios para compararlos y saber cuales podemos permitirnos.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Ingresos mensuales" value={formatEuro(totalIncome)} />
        <StatCard label="Gastos actuales" value={formatEuro(currentTotalExpenses)} />
        <StatCard
          label="Ahorro disponible"
          value={formatEuro(availableSavings)}
          tone={availableSavings >= 0 ? "positive" : "negative"}
        />
        <StatCard label="Alquiler max. recomendado" value={formatEuro(maxRent.maxRecommendedRent)} tone="positive" />
        <StatCard label="Viviendas guardadas" value={String(properties.length)} />
        <StatCard
          label="Viviendas viables"
          value={String(viableCount)}
          tone={viableCount > 0 ? "positive" : "default"}
        />
      </div>

      <AddPropertyForm />

      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100">Viviendas ({properties.length})</h2>
        <ExportExcelButton />
      </div>

      {properties.length === 0 ? (
        <div className="card p-10 text-center text-slate-500 dark:text-slate-400">
          <Home className="h-8 w-8 mx-auto text-slate-300 mb-2 dark:text-slate-700" />
          Todavia no has anadido ninguna vivienda. Pega el enlace de un anuncio arriba para empezar.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {viewModels.map((vm) => (
            <PropertyCard
              key={vm.property.id}
              property={vm.property}
              viability={vm.viability}
              initialTotal={vm.initial.total}
              recommendation={vm.recommendation}
            />
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <EconomySection household={household} />
        <FinancialConfigSection config={household.financialConfig} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <ExpensesSection expenses={expenses} />
        <EmergencyFundCard
          goal={householdData.emergencyFundGoal}
          monthlySavings={availableSavings}
          monthsToReach={availableSavings > 0 ? Math.ceil(householdData.emergencyFundGoal / availableSavings) : null}
        />
      </div>

      <Disclaimer />
    </div>
  );
}
