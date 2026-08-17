import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { toConfigData, toExpenseData, toHouseholdData } from "@/lib/services/mappers";
import { buildPropertyViewModel } from "@/lib/propertyViewModel";
import { parseJsonStringArray } from "@/lib/services/jsonFields";
import { ComparatorTable, type ComparatorRow } from "@/components/ComparatorTable";
import { Disclaimer } from "@/components/Disclaimer";

export const dynamic = "force-dynamic";

export default async function ComparadorPage() {
  const household = await getOrCreateHousehold();
  const [expenses, properties] = await Promise.all([
    prisma.expense.findMany({ where: { householdId: household.id } }),
    prisma.property.findMany({
      include: { expenses: true, initialCosts: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const householdData = toHouseholdData(household);
  const configData = toConfigData(household.financialConfig);
  const expenseData = expenses.map(toExpenseData);

  const rows: ComparatorRow[] = properties.map((p) => {
    const vm = buildPropertyViewModel(
      { ...p, images: parseJsonStringArray(p.images), features: parseJsonStringArray(p.features) },
      householdData,
      configData,
      expenseData
    );
    return {
      id: p.id,
      title: p.title ?? "Vivienda sin titulo",
      source: p.source,
      url: p.url,
      price: p.price,
      pricePerM2: p.pricePerM2,
      surface: p.surface,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      housingCost: vm.viability.housingCost,
      percentHousing: vm.viability.percentHousing,
      totalExpenses: vm.viability.totalExpenses,
      remainingMoney: vm.viability.remainingMoney,
      initialTotal: vm.initial.total,
      rating: vm.viability.rating,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">Comparar viviendas</h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">
          Selecciona las viviendas que quieres comparar y ordena la tabla por el criterio que te interese.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="card p-10 text-center text-slate-500 dark:text-slate-400">
          Todavia no hay viviendas guardadas. Anade alguna desde el dashboard para poder compararlas.
        </div>
      ) : (
        <ComparatorTable rows={rows} />
      )}

      <Disclaimer />
    </div>
  );
}
