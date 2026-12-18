import { catalogSchema, type Catalog } from "@/modules/curriculum/schema";
import { competencies } from "./competencies";
import { items } from "./items";
import { lessons } from "./lessons";
import { references, release } from "./release";
import { modules, stages, units } from "./structure";

/** The complete, developer-managed curriculum catalog. */
export const catalog: Catalog = catalogSchema.parse({
  release,
  references,
  competencies,
  stages,
  modules,
  units,
  lessons,
  items,
});
