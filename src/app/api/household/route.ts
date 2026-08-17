import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateHousehold } from "@/lib/services/household";
import { householdUpdateSchema } from "@/lib/validation/schemas";
import { handleApiError } from "@/lib/services/apiResponses";

export async function GET() {
  try {
    const household = await getOrCreateHousehold();
    return NextResponse.json(household);
  } catch (err) {
    return handleApiError(err, "household:GET");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const data = householdUpdateSchema.parse(body);
    const household = await getOrCreateHousehold();
    const updated = await prisma.household.update({
      where: { id: household.id },
      data,
      include: { financialConfig: true },
    });
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err, "household:PATCH");
  }
}
