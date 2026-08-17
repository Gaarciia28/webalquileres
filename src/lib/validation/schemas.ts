import { z } from "zod";

export const expenseCategorySchema = z.enum([
  "VIVIENDA",
  "TRANSPORTE",
  "ALIMENTACION",
  "SUSCRIPCIONES",
  "OTROS",
]);

export const propertySourceSchema = z.enum([
  "IDEALISTA",
  "FOTOCASA",
  "HABITACLIA",
  "PISOS_COM",
  "YAENCONTRE",
  "OTRA",
]);

export const importRequestSchema = z.object({
  url: z.string().trim().min(1, "La URL es obligatoria").url("Introduce una URL valida"),
});

const nullableString = z.string().trim().max(5000).nullish();
const nullableNumber = z.number().finite().nullish();
const nullableBool = z.boolean().nullish();

export const propertyExpensesSchema = z.object({
  electricity: z.number().min(0).max(100000).default(0),
  water: z.number().min(0).max(100000).default(0),
  gas: z.number().min(0).max(100000).default(0),
  heating: z.number().min(0).max(100000).default(0),
  internet: z.number().min(0).max(100000).default(0),
  community: z.number().min(0).max(100000).default(0),
  insurance: z.number().min(0).max(100000).default(0),
  other: z.number().min(0).max(100000).default(0),
});

export const propertyInitialCostsSchema = z.object({
  firstMonth: z.number().min(0).max(1000000).default(0),
  deposit: z.number().min(0).max(1000000).default(0),
  agencyFees: z.number().min(0).max(1000000).default(0),
  moving: z.number().min(0).max(1000000).default(0),
  utilitiesSetup: z.number().min(0).max(1000000).default(0),
  furniture: z.number().min(0).max(1000000).default(0),
  other: z.number().min(0).max(1000000).default(0),
});

export const propertyUpdateSchema = z.object({
  title: nullableString,
  price: nullableNumber,
  pricePerM2: nullableNumber,
  address: nullableString,
  municipality: nullableString,
  province: nullableString,
  surface: nullableNumber,
  bedrooms: z.number().int().min(0).max(50).nullish(),
  bathrooms: z.number().int().min(0).max(50).nullish(),
  floor: nullableString,
  hasElevator: nullableBool,
  hasTerrace: nullableBool,
  hasBalcony: nullableBool,
  hasGarage: nullableBool,
  hasStorageRoom: nullableBool,
  hasPool: nullableBool,
  hasGarden: nullableBool,
  hasAC: nullableBool,
  hasHeating: nullableBool,
  furnished: nullableBool,
  petsAllowed: nullableBool,
  communityFees: nullableNumber,
  deposit: nullableNumber,
  listingDate: nullableString,
  description: z.string().trim().max(20000).nullish(),
  images: z.array(z.string().trim().max(2000)).max(50).optional(),
  features: z.array(z.string().trim().max(200)).max(100).optional(),
  source: propertySourceSchema.optional(),
  url: z.string().trim().url().optional(),
  expenses: propertyExpensesSchema.partial().optional(),
  initialCosts: propertyInitialCostsSchema.partial().optional(),
});

export const propertyCreateSchema = propertyUpdateSchema.extend({
  url: z.string().trim().url("Introduce una URL valida"),
});

export const householdUpdateSchema = z.object({
  incomePerson1Name: z.string().trim().min(1).max(60).optional(),
  incomePerson1: z.number().min(0).max(1000000).optional(),
  incomePerson2Name: z.string().trim().min(1).max(60).optional(),
  incomePerson2: z.number().min(0).max(1000000).optional(),
  minSavingsDesired: z.number().min(0).max(1000000).optional(),
  emergencyFundGoal: z.number().min(0).max(10000000).optional(),
});

export const financialConfigUpdateSchema = z.object({
  viableMaxPercent: z.number().min(1).max(100).optional(),
  adjustedMaxPercent: z.number().min(1).max(100).optional(),
  minComfortableRemaining: z.number().min(0).max(1000000).optional(),
  minAcceptableRemaining: z.number().min(0).max(1000000).optional(),
  estimatedMonthlyUtilities: z.number().min(0).max(100000).optional(),
});

export const expenseCreateSchema = z.object({
  category: expenseCategorySchema,
  name: z.string().trim().min(1, "El nombre es obligatorio").max(120),
  amount: z.number().min(0).max(1000000),
  recurring: z.boolean().default(true),
});

export const expenseUpdateSchema = expenseCreateSchema.partial();

export const exportRequestSchema = z.object({
  propertyIds: z.array(z.string()).optional(),
});
