import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { financialConfigUpdateSchema } from "@/lib/validation/schemas";
import { handleApiError } from "@/lib/services/apiResponses";

export async function GET() {
  try {
    const household = await getOrCreateHousehold();
    return NextResponse.json(household.financialConfig);
  } catch (err) {
    return handleApiError(err, "config:GET");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const data = financialConfigUpdateSchema.parse(body);
    const household = await getOrCreateHousehold();
    const updated = await prisma.financialConfig.update({
      where: { householdId: household.id },
      data,
    });
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err, "config:PATCH");
  }
}
