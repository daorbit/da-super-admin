import "./load-env";
import { CATALOG_PRODUCTS } from "@/config/catalog";
import { recordAudit } from "@/server/audit/record";
import { importCatalogSeed } from "@/server/catalog/catalog.service";
import { disconnectFromDatabase } from "@/server/db/connect";
import { seedProducts } from "@/server/products/products.service";
import { seedSystemRoles } from "@/server/roles/roles.service";

const SEED_ACTOR = { type: "system" as const, id: "seed" };

await seedSystemRoles();
await seedProducts();
await recordAudit({ actor: SEED_ACTOR, action: "system.seeded", after: { roles: true, products: true } });
console.log("Seeded system roles and the product registry.");

for (const productKey of CATALOG_PRODUCTS) {
  const { imported } = await importCatalogSeed(productKey, SEED_ACTOR.id);
  if (!imported) continue;
  await recordAudit({ actor: SEED_ACTOR, action: "catalog.imported", product: productKey, target: { kind: "catalog", id: productKey } });
  console.log(`Imported ${productKey}'s plans and offers as catalogue v1.`);
}

await disconnectFromDatabase();
