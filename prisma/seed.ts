import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingHousehold = await prisma.household.findFirst();
  const household =
    existingHousehold ??
    (await prisma.household.create({
      data: {
        incomePerson1Name: "Persona 1",
        incomePerson1: 1500,
        incomePerson2Name: "Persona 2",
        incomePerson2: 1400,
        minSavingsDesired: 500,
        emergencyFundGoal: 10000,
      },
    }));

  await prisma.financialConfig.upsert({
    where: { householdId: household.id },
    update: {},
    create: { householdId: household.id },
  });

  const expenseCount = await prisma.expense.count({ where: { householdId: household.id } });
  if (expenseCount === 0) {
    await prisma.expense.createMany({
      data: [
        { householdId: household.id, category: "TRANSPORTE", name: "Combustible", amount: 80 },
        { householdId: household.id, category: "TRANSPORTE", name: "Seguro del coche", amount: 40 },
        { householdId: household.id, category: "TRANSPORTE", name: "Transporte publico", amount: 20 },
        { householdId: household.id, category: "ALIMENTACION", name: "Supermercado", amount: 300 },
        { householdId: household.id, category: "ALIMENTACION", name: "Restaurantes / comida fuera", amount: 100 },
        { householdId: household.id, category: "SUSCRIPCIONES", name: "Netflix", amount: 13 },
        { householdId: household.id, category: "SUSCRIPCIONES", name: "Spotify", amount: 11 },
        { householdId: household.id, category: "SUSCRIPCIONES", name: "Gimnasio", amount: 30 },
        { householdId: household.id, category: "OTROS", name: "Telefono", amount: 25 },
        { householdId: household.id, category: "OTROS", name: "Ocio", amount: 80 },
        { householdId: household.id, category: "OTROS", name: "Ropa", amount: 40 },
        { householdId: household.id, category: "OTROS", name: "Salud", amount: 20 },
      ],
    });
  }

  const propertyCount = await prisma.property.count();
  if (propertyCount === 0) {
    await prisma.property.create({
      data: {
        url: "https://www.ejemplo-idealista.test/inmueble/00001",
        source: "IDEALISTA",
        title: "Piso de 2 habitaciones en el centro (ejemplo)",
        price: 850,
        pricePerM2: 12.14,
        address: "Calle Ejemplo 12",
        municipality: "Valencia",
        province: "Valencia",
        surface: 70,
        bedrooms: 2,
        bathrooms: 1,
        floor: "3o",
        hasElevator: true,
        hasTerrace: false,
        hasBalcony: true,
        hasGarage: false,
        hasStorageRoom: false,
        hasPool: false,
        hasGarden: false,
        hasAC: true,
        hasHeating: true,
        furnished: false,
        petsAllowed: true,
        communityFees: 40,
        deposit: 850,
        listingDate: new Date(),
        description:
          "Vivienda de ejemplo (dato ficticio) para probar la aplicacion. Piso luminoso y exterior cerca del centro.",
        images: "[]",
        features: JSON.stringify(["Exterior", "Reformado"]),
        importStatus: "MANUAL",
        expenses: { create: { electricity: 70, water: 30, gas: 40, heating: 20, internet: 35, community: 40 } },
        initialCosts: { create: { firstMonth: 850, deposit: 850, moving: 200 } },
      },
    });

    await prisma.property.create({
      data: {
        url: "https://www.ejemplo-fotocasa.test/vivienda/00002",
        source: "FOTOCASA",
        title: "Piso de 3 habitaciones con terraza (ejemplo)",
        price: 1000,
        pricePerM2: 11.76,
        address: "Avenida de Prueba 45",
        municipality: "Madrid",
        province: "Madrid",
        surface: 85,
        bedrooms: 3,
        bathrooms: 2,
        floor: "1o",
        hasElevator: true,
        hasTerrace: true,
        hasBalcony: false,
        hasGarage: true,
        hasStorageRoom: true,
        hasPool: false,
        hasGarden: false,
        hasAC: true,
        hasHeating: true,
        furnished: true,
        petsAllowed: false,
        communityFees: 60,
        deposit: 1000,
        listingDate: new Date(),
        description:
          "Vivienda de ejemplo (dato ficticio) para probar la aplicacion. Amplio piso con garaje y trastero incluidos.",
        images: "[]",
        features: JSON.stringify(["Amueblado", "Garaje incluido"]),
        importStatus: "MANUAL",
        expenses: { create: { electricity: 85, water: 35, gas: 45, heating: 25, internet: 35, community: 60 } },
        initialCosts: { create: { firstMonth: 1000, deposit: 1000, agencyFees: 500, moving: 300 } },
      },
    });

    await prisma.property.create({
      data: {
        url: "https://www.ejemplo-pisos.test/anuncio/00003",
        source: "PISOS_COM",
        title: "Piso de 3 habitaciones con piscina comunitaria (ejemplo)",
        price: 1200,
        pricePerM2: 13.33,
        address: "Paseo Ficticio 8",
        municipality: "Barcelona",
        province: "Barcelona",
        surface: 90,
        bedrooms: 3,
        bathrooms: 2,
        floor: "5o",
        hasElevator: true,
        hasTerrace: true,
        hasBalcony: true,
        hasGarage: true,
        hasStorageRoom: false,
        hasPool: true,
        hasGarden: true,
        hasAC: true,
        hasHeating: true,
        furnished: false,
        petsAllowed: true,
        communityFees: 90,
        deposit: 1200,
        listingDate: new Date(),
        description:
          "Vivienda de ejemplo (dato ficticio) para probar la aplicacion. Urbanizacion con piscina y zonas verdes.",
        images: "[]",
        features: JSON.stringify(["Piscina comunitaria", "Zonas verdes"]),
        importStatus: "MANUAL",
        expenses: { create: { electricity: 90, water: 40, gas: 50, heating: 30, internet: 35, community: 90 } },
        initialCosts: { create: { firstMonth: 1200, deposit: 1200, agencyFees: 600, moving: 300 } },
      },
    });
  }

  console.log("Seed completado.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
