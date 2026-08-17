import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/services/apiResponses";
import { parseJsonStringArray } from "@/lib/services/jsonFields";

export async function GET() {
  try {
    const properties = await prisma.property.findMany({
      include: { expenses: true, initialCosts: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(
      properties.map((p) => ({
        ...p,
        images: parseJsonStringArray(p.images),
        features: parseJsonStringArray(p.features),
      }))
    );
  } catch (err) {
    return handleApiError(err, "properties:GET");
  }
}
