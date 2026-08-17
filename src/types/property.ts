import type { Property, PropertyExpenses, PropertyInitialCosts } from "@prisma/client";

/** Property shape used across server components and client components: images/features
 *  already parsed into arrays (the DB stores them as JSON-encoded strings). */
export type PropertyClient = Omit<Property, "images" | "features"> & {
  images: string[];
  features: string[];
  expenses: PropertyExpenses | null;
  initialCosts: PropertyInitialCosts | null;
};
