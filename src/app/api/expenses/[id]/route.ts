import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { expenseUpdateSchema } from "@/lib/validation/schemas";
import { handleApiError, jsonError } from "@/lib/services/apiResponses";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = expenseUpdateSchema.parse(body);
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) return jsonError("Gasto no encontrado.", 404);
    const updated = await prisma.expense.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err, "expenses/[id]:PATCH");
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) return jsonError("Gasto no encontrado.", 404);
    await prisma.expense.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "expenses/[id]:DELETE");
  }
}
