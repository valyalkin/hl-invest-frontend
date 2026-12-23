import type { Converted } from '@/app/lib/definitions';
import { formatCompact, formatDate, formatPrice } from '@/app/lib/format';
import InfoTooltip from '@/app/ui/market/info-tooltip';

/**
 * An amount in the caller's base currency, under the native one (003 FR-019): "CAD 5.02T" with the
 * rate, its ECB date and source on hover and focus, or "CAD n/a" when no rate is within 5 days.
 * Renders nothing when the base currency is the amount's own.
 */
export default function ConvertedAmount({
  converted,
  kind = 'compact',
}: {
  converted: Converted | null | undefined;
  kind?: 'compact' | 'price';
}) {
  if (!converted) {
    return null;
  }
  if ('reason' in converted) {
    return (
      <span className="block text-xs text-muted">
        {converted.currency} n/a: no rate within 5 days
      </span>
    );
  }
  const amount =
    kind === 'price'
      ? formatPrice(converted.amount)
      : formatCompact(converted.amount);
  return (
    <span className="block text-xs text-ink-2">
      <InfoTooltip label={`${converted.currency} ${amount}`}>
        @ {converted.rate} on {formatDate(converted.rateDate)} (
        {converted.source})
      </InfoTooltip>
    </span>
  );
}
