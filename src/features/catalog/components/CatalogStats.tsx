import { Stat, StatGroup } from "@/components/ui/Stat";
import { catalogCopy } from "@/features/catalog/copy";
import { formatDateTime } from "@/lib/format";
import type { FxView, ReleaseSummary } from "@/server/catalog/catalog.types";

const RATE_DIGITS = 5;

export function CatalogStats({ fx, latest }: { fx: FxView; latest: ReleaseSummary | undefined }) {
  return (
    <StatGroup label={catalogCopy.fxLabel}>
      <Stat
        label={catalogCopy.fxLabel}
        value={fx.configured ? catalogCopy.fxConnected : catalogCopy.fxMissing}
        detail={fx.configured ? `Base currency ${fx.base}` : catalogCopy.fxMissingDetail}
      />
      <Stat label={catalogCopy.usdPerInr} value={fx.usd ? fx.usd.toFixed(RATE_DIGITS) : "—"} detail={fx.fetchedAt ? `${catalogCopy.lastFetched} ${formatDateTime(fx.fetchedAt)}` : undefined} />
      <Stat
        label={catalogCopy.published}
        value={latest ? catalogCopy.version(latest.version) : "—"}
        detail={latest ? `${catalogCopy.reasons[latest.reason]} · ${formatDateTime(latest.publishedAt)}` : catalogCopy.notPublished}
      />
    </StatGroup>
  );
}
