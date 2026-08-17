import type { PropertySource } from "@/types/domain";
import type { ImportResult, PropertyImporter } from "./types";
import { genericParse } from "./genericParse";

/**
 * Every adapter delegates its actual field extraction to `genericParse`
 * (JSON-LD + Open Graph + text heuristics), which is what real listings
 * sites expose without JavaScript execution. Site-specific classes exist so
 * each source is explicitly modeled and can grow bespoke selectors later
 * without touching the shared engine or the other adapters.
 */
abstract class BaseSiteImporter implements PropertyImporter {
  abstract source: PropertySource;
  abstract canHandle(hostname: string): boolean;

  parse(html: string, url: string): ImportResult {
    return genericParse(html, url, this.source);
  }
}

export class IdealistaImporter extends BaseSiteImporter {
  source: PropertySource = "IDEALISTA";
  canHandle(hostname: string): boolean {
    return /(^|\.)idealista\.(com|pt|it)$/i.test(hostname);
  }
}

export class FotocasaImporter extends BaseSiteImporter {
  source: PropertySource = "FOTOCASA";
  canHandle(hostname: string): boolean {
    return /(^|\.)fotocasa\.es$/i.test(hostname);
  }
}

export class HabitacliaImporter extends BaseSiteImporter {
  source: PropertySource = "HABITACLIA";
  canHandle(hostname: string): boolean {
    return /(^|\.)habitaclia\.com$/i.test(hostname);
  }
}

export class PisosComImporter extends BaseSiteImporter {
  source: PropertySource = "PISOS_COM";
  canHandle(hostname: string): boolean {
    return /(^|\.)pisos\.com$/i.test(hostname);
  }
}

export class YaencontreImporter extends BaseSiteImporter {
  source: PropertySource = "YAENCONTRE";
  canHandle(hostname: string): boolean {
    return /(^|\.)yaencontre\.com$/i.test(hostname);
  }
}

export class GenericPropertyImporter extends BaseSiteImporter {
  source: PropertySource = "OTRA";
  canHandle(): boolean {
    return true; // catch-all fallback
  }
}

const ADAPTERS: PropertyImporter[] = [
  new IdealistaImporter(),
  new FotocasaImporter(),
  new HabitacliaImporter(),
  new PisosComImporter(),
  new YaencontreImporter(),
];

export function detectImporter(hostname: string): PropertyImporter {
  return ADAPTERS.find((adapter) => adapter.canHandle(hostname)) ?? new GenericPropertyImporter();
}
