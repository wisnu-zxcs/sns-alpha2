import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { catalog } from "../src/content/curriculum";
import { buildSeedSql } from "../src/modules/curriculum/seed";
import { validateCatalog } from "../src/modules/curriculum/validate";

const issues = validateCatalog(catalog);
if (issues.length > 0) {
  console.error("Content is not consistent:\n- " + issues.join("\n- "));
  process.exit(1);
}

const out = resolve(__dirname, "../src/db/seed/0001_curriculum_seed.sql");
writeFileSync(out, buildSeedSql(catalog));
console.log(`Wrote ${out}`);
