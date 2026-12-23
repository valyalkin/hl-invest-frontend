import type { Converted, Money } from '@/app/lib/definitions';
import { formatDate, formatMoneyCompact } from '@/app/lib/format';
import ConvertedAmount from '@/app/ui/market/converted-amount';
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
  converted,
}: {
  marketCap: Money | null | undefined;
  partial: boolean;
  sharesAsOf?: string | null;
  missingClasses?: readonly string[];
  converted?: Converted | null;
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
      <ConvertedAmount converted={converted} />
      {partial && (
        <span className="text-xs text-muted">
          partial: unlisted class not counted
          {missingClasses.length > 0 && ` (${missingClasses.join(', ')})`}
        </span>
      )}
    </span>
  );
}
