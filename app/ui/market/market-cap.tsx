import type { Money } from '@/app/lib/definitions';
import { formatDate, formatMoneyCompact } from '@/app/lib/format';
import InfoTooltip from '@/app/ui/market/info-tooltip';

/**
 * Market capitalisation: close × shares outstanding, with the share-count date on hover and focus.
 * A partial value says which classes it leaves out; a missing one is "—", never zero.
 */
export default function MarketCap({
  marketCap,
  partial,
  sharesAsOf,
  missingClasses = [],
}: {
  marketCap: Money | null | undefined;
  partial: boolean;
  sharesAsOf?: string | null;
  missingClasses?: readonly string[];
}) {
  if (!marketCap) {
    return (
      <InfoTooltip label="—">
        Not available: no share count filed yet for this date.
      </InfoTooltip>
    );
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <InfoTooltip label={formatMoneyCompact(marketCap)}>
        Market cap = close × shares outstanding
        {sharesAsOf
          ? `, with shares as of ${formatDate(sharesAsOf)}.`
          : ', with the latest filed share count.'}
      </InfoTooltip>
      {partial && (
        <span className="text-xs text-muted">
          partial: unlisted class not counted
          {missingClasses.length > 0 && ` (${missingClasses.join(', ')})`}
        </span>
      )}
    </span>
  );
}
