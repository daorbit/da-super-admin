import "./load-env";
import { recordAudit } from "@/server/audit/record";
import { disconnectFromDatabase } from "@/server/db/connect";
import { seedProducts } from "@/server/products/products.service";
import { seedSystemRoles } from "@/server/roles/roles.service";

await seedSystemRoles();
await seedProducts();
await recordAudit({ actor: { type: "system", id: "seed" }, action: "system.seeded", after: { roles: true, products: true } });
console.log("Seeded system roles and the product registry.");
await disconnectFromDatabase();
