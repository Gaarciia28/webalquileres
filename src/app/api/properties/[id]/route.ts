import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { propertyUpdateSchema } from "@/lib/validation/schemas";
import { handleApiError, jsonError } from "@/lib/services/apiResponses";
import { parseJsonStringArray, serializeJsonStringArray } from "@/lib/services/jsonFields";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function toClientJson<T extends { images: string; features: string }>(property: T) {
  return {
    ...property,
    images: parseJsonStringArray(property.images),
    features: parseJsonStringArray(property.features),
  };
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const property = await prisma.property.findUnique({
      where: { id },
      include: { expenses: true, initialCosts: true },
    });
    if (!property) return jsonError("Vivienda no encontrada.", 404);
    return NextResponse.json(toClientJson(property));
  } catch (err) {
    return handleApiError(err, "properties/[id]:GET");
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data = propertyUpdateSchema.parse(body);
    const { expenses, initialCosts, images, features, ...propertyFields } = data;

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) return jsonError("Vivienda no encontrada.", 404);

    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...propertyFields,
        images: images ? serializeJsonStringArray(images) : undefined,
        features: features ? serializeJsonStringArray(features) : undefined,
        listingDate: propertyFields.listingDate ? new Date(propertyFields.listingDate) : undefined,
        ...(expenses
          ? { expenses: { upsert: { create: expenses, update: expenses } } }
          : {}),
        ...(initialCosts
          ? { initialCosts: { upsert: { create: initialCosts, update: initialCosts } } }
          : {}),
      },
      include: { expenses: true, initialCosts: true },
    });
    return NextResponse.json(toClientJson(updated));
  } catch (err) {
    return handleApiError(err, "properties/[id]:PATCH");
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) return jsonError("Vivienda no encontrada.", 404);
    await prisma.property.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "properties/[id]:DELETE");
  }
}
