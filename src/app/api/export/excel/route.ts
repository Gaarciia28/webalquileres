import { type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { generateWorkbook } from "@/lib/services/excelExporter";
import {
  toConfigData,
  toExpenseData,
  toHouseholdData,
  toPropertyExpensesData,
  toPropertyInitialCostsData,
} from "@/lib/services/mappers";
import { exportRequestSchema } from "@/lib/validation/schemas";
import { handleApiError } from "@/lib/services/apiResponses";
import type { ExportData } from "@/types/export";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { propertyIds } = exportRequestSchema.parse(body);

    const household = await getOrCreateHousehold();
    const [expenses, properties] = await Promise.all([
      prisma.expense.findMany({ where: { householdId: household.id } }),
      prisma.property.findMany({
        where: propertyIds && propertyIds.length > 0 ? { id: { in: propertyIds } } : undefined,
        include: { expenses: true, initialCosts: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const exportData: ExportData = {
      household: toHouseholdData(household),
      config: toConfigData(household.financialConfig),
      householdExpenses: expenses.map((e) => ({ ...toExpenseData(e), id: e.id, name: e.name })),
      properties: properties.map((p) => ({
        id: p.id,
        title: p.title,
        url: p.url,
        source: p.source,
        price: p.price,
        municipality: p.municipality,
        province: p.province,
        address: p.address,
        surface: p.surface,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        supplies: toPropertyExpensesData(p.expenses),
        initialCosts: toPropertyInitialCostsData(p.initialCosts),
      })),
    };

    const workbook = generateWorkbook(exportData);
    const buffer = await workbook.xlsx.writeBuffer();

    const filename = `mis-pisos-en-alquiler-${new Date().toISOString().slice(0, 10)}.xlsx`;

    return new Response(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleApiError(err, "export/excel:POST");
  }
}
