import { recordAudit } from "@/server/audit/record";
import { syncCatalogFx } from "@/server/catalog/catalog.service";
import { isCronRequest } from "@/server/security/cron-auth";

const CRON_ACTOR = { type: "system" as const, id: "fx-cron" };
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  if (!isCronRequest(request)) return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });

  try {
    const result = await syncCatalogFx(CRON_ACTOR.id);
    await recordAudit({ actor: CRON_ACTOR, action: "catalog.fx_synced", target: { kind: "catalog", id: "all" }, after: { rate: result.snapshot.rates.USD, changes: result.changes, releases: result.releases } });
    return Response.json({ ok: true, rate: result.snapshot.rates.USD, changes: result.changes, releases: result.releases }, { headers: NO_STORE });
  } catch (error) {
    const message = error instanceof Error ? error.message : "fx sync failed";
    console.error("fx sync failed, prices unchanged", message);
    await recordAudit({ actor: CRON_ACTOR, action: "catalog.fx_synced", target: { kind: "catalog", id: "all" }, outcome: "failed", reason: message }).catch(() => {});
    return Response.json({ ok: false, error: message }, { status: 502, headers: NO_STORE });
  }
}
