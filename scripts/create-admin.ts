import "./load-env";
import { parseArgs } from "node:util";
import { z } from "zod";
import { createInvite } from "@/server/admins/invites";
import { superAdminRoleId } from "@/server/admins/admins.service";
import { recordAudit } from "@/server/audit/record";
import { disconnectFromDatabase } from "@/server/db/connect";
import { ALL } from "@/server/rbac/access";
import { seedSystemRoles } from "@/server/roles/roles.service";

const { values, positionals } = parseArgs({ options: { email: { type: "string" } }, allowPositionals: true });
const email = z.string().trim().toLowerCase().email().safeParse(values.email ?? positionals[0]);
if (!email.success) {
  console.error("Usage: npm run admin:create -- --email you@example.com");
  process.exit(1);
}

await seedSystemRoles();
const roleId = await superAdminRoleId();
if (!roleId) throw new Error("The Super Admin role is missing after seeding.");

const { invite, url } = await createInvite({ email: email.data, roleId, products: ALL, invitedBy: null });
await recordAudit({
  actor: { type: "system", id: "cli" },
  action: "admin.invited",
  target: { kind: "admin_invite", id: String(invite._id), label: email.data },
  after: { role: "super_admin", products: ALL },
});

console.log(`Super Admin invite for ${email.data}. Open it within 72 hours:\n\n${url}\n`);
await disconnectFromDatabase();
