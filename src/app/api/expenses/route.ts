import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { expenseCreateSchema } from "@/lib/validation/schemas";
import { handleApiError } from "@/lib/services/apiResponses";

export async function GET() {
  try {
    const household = await getOrCreateHousehold();
    const expenses = await prisma.expense.findMany({
      where: { householdId: household.id },
      orderBy: [{ category: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json(expenses);
  } catch (err) {
    return handleApiError(err, "expenses:GET");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = expenseCreateSchema.parse(body);
    const household = await getOrCreateHousehold();
    const expense = await prisma.expense.create({
      data: { ...data, householdId: household.id },
    });
    return NextResponse.json(expense, { status: 201 });
  } catch (err) {
    return handleApiError(err, "expenses:POST");
  }
}
