import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { importPropertyFromUrl } from "@/lib/importers";
import { importRequestSchema } from "@/lib/validation/schemas";
import { handleApiError, jsonError } from "@/lib/services/apiResponses";
import { checkRateLimit, requestKey } from "@/lib/services/rateLimit";
import { DEFAULT_SUPPLY_ESTIMATES } from "@/lib/services/mappers";
import { serializeJsonStringArray } from "@/lib/services/jsonFields";

const IMPORT_RATE_LIMIT = { limit: 10, windowMs: 60_000 };

export async function POST(request: NextRequest) {
  try {
    const { allowed, retryAfterMs } = checkRateLimit(
      `import:${requestKey(request)}`,
      IMPORT_RATE_LIMIT
    );
    if (!allowed) {
      return jsonError(
        "Demasiadas importaciones seguidas. Espera unos segundos e intentalo de nuevo.",
        429,
        { retryAfterMs }
      );
    }

    const body = await request.json();
    const { url } = importRequestSchema.parse(body);

    const result = await importPropertyFromUrl(url);
    const d = result.data;

    const property = await prisma.property.create({
      data: {
        url: d.originalUrl,
        source: d.source,
        title: d.title,
        price: d.price,
        pricePerM2: d.pricePerM2,
        address: d.address,
        municipality: d.municipality,
        province: d.province,
        surface: d.surface,
        bedrooms: d.bedrooms,
        bathrooms: d.bathrooms,
        floor: d.floor,
        hasElevator: d.hasElevator,
        hasTerrace: d.hasTerrace,
        hasBalcony: d.hasBalcony,
        hasGarage: d.hasGarage,
        hasStorageRoom: d.hasStorageRoom,
        hasPool: d.hasPool,
        hasGarden: d.hasGarden,
        hasAC: d.hasAC,
        hasHeating: d.hasHeating,
        furnished: d.furnished,
        petsAllowed: d.petsAllowed,
        communityFees: d.communityFees,
        deposit: d.deposit,
        listingDate: d.listingDate ? new Date(d.listingDate) : null,
        description: d.description,
        images: serializeJsonStringArray(d.images),
        features: serializeJsonStringArray(d.features),
        importStatus: result.status,
        importNotes: result.debugMessage ? `import_code:${result.debugMessage}` : null,
        expenses: {
          create: {
            ...DEFAULT_SUPPLY_ESTIMATES,
            community: d.communityFees ?? 0,
          },
        },
        initialCosts: {
          create: {
            deposit: d.deposit ?? 0,
            firstMonth: d.price ?? 0,
          },
        },
      },
      include: { expenses: true, initialCosts: true },
    });

    const userMessage =
      result.status === "SUCCESS"
        ? "Anuncio anadido correctamente."
        : result.status === "PARTIAL"
          ? "Hemos anadido la vivienda, pero no pudimos obtener todos los datos automaticamente. Puedes completarlos manualmente."
          : "No hemos podido obtener los datos automaticamente. Puedes completarlos manualmente.";

    return NextResponse.json(
      { property, importStatus: result.status, message: userMessage },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err, "properties/import:POST");
  }
}
