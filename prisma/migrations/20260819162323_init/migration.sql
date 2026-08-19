-- CreateTable
CREATE TABLE "Household" (
    "id" TEXT NOT NULL,
    "incomePerson1Name" TEXT NOT NULL DEFAULT 'Persona 1',
    "incomePerson1" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "incomePerson2Name" TEXT NOT NULL DEFAULT 'Persona 2',
    "incomePerson2" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "minSavingsDesired" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "emergencyFundGoal" DOUBLE PRECISION NOT NULL DEFAULT 10000,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Household_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialConfig" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "viableMaxPercent" DOUBLE PRECISION NOT NULL DEFAULT 30,
    "adjustedMaxPercent" DOUBLE PRECISION NOT NULL DEFAULT 40,
    "minComfortableRemaining" DOUBLE PRECISION NOT NULL DEFAULT 600,
    "minAcceptableRemaining" DOUBLE PRECISION NOT NULL DEFAULT 200,
    "estimatedMonthlyUtilities" DOUBLE PRECISION NOT NULL DEFAULT 195,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinancialConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "recurring" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Property" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'OTRA',
    "title" TEXT,
    "price" DOUBLE PRECISION,
    "pricePerM2" DOUBLE PRECISION,
    "address" TEXT,
    "municipality" TEXT,
    "province" TEXT,
    "surface" DOUBLE PRECISION,
    "bedrooms" INTEGER,
    "bathrooms" INTEGER,
    "floor" TEXT,
    "hasElevator" BOOLEAN,
    "hasTerrace" BOOLEAN,
    "hasBalcony" BOOLEAN,
    "hasGarage" BOOLEAN,
    "hasStorageRoom" BOOLEAN,
    "hasPool" BOOLEAN,
    "hasGarden" BOOLEAN,
    "hasAC" BOOLEAN,
    "hasHeating" BOOLEAN,
    "furnished" BOOLEAN,
    "petsAllowed" BOOLEAN,
    "communityFees" DOUBLE PRECISION,
    "deposit" DOUBLE PRECISION,
    "listingDate" TIMESTAMP(3),
    "description" TEXT,
    "images" TEXT NOT NULL DEFAULT '[]',
    "features" TEXT NOT NULL DEFAULT '[]',
    "importStatus" TEXT NOT NULL DEFAULT 'MANUAL',
    "importNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Property_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PropertyExpenses" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "electricity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "water" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gas" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "heating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "internet" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "community" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "insurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "other" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "PropertyExpenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PropertyInitialCosts" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "firstMonth" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "deposit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "agencyFees" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "moving" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "utilitiesSetup" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "furniture" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "other" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "PropertyInitialCosts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinancialConfig_householdId_key" ON "FinancialConfig"("householdId");

-- CreateIndex
CREATE INDEX "Expense_householdId_idx" ON "Expense"("householdId");

-- CreateIndex
CREATE INDEX "Property_source_idx" ON "Property"("source");

-- CreateIndex
CREATE UNIQUE INDEX "PropertyExpenses_propertyId_key" ON "PropertyExpenses"("propertyId");

-- CreateIndex
CREATE UNIQUE INDEX "PropertyInitialCosts_propertyId_key" ON "PropertyInitialCosts"("propertyId");

-- AddForeignKey
ALTER TABLE "FinancialConfig" ADD CONSTRAINT "FinancialConfig_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PropertyExpenses" ADD CONSTRAINT "PropertyExpenses_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PropertyInitialCosts" ADD CONSTRAINT "PropertyInitialCosts_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
