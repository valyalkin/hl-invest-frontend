import type { Converted, Money } from '@/app/lib/definitions';
import { formatDate, formatMoneyCompact } from '@/app/lib/format';
import ConvertedAmount from '@/app/ui/market/converted-amount';
import InfoTooltip from '@/app/ui/market/info-tooltip';

/** `us-gaap:CommonClassBMember` → `Class B`; other members spelled out in words. */
export function classLabel(member: string): string {
  const local = member
    .slice(member.lastIndexOf(':') + 1)
    .replace(/Member$/, '');
  const letter = /Class([A-Z0-9]+)$/.exec(local);
  if (letter) return `Class ${letter[1]}`;
  return local.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
}

function named(members: readonly string[]): string {
  return members.length > 0 ? ` (${members.map(classLabel).join(', ')})` : '';
}

/**
 * Market capitalisation: close × shares outstanding, with the share-count date on hover and focus.
 * A partial value says which classes it leaves out; one that counts unlisted classes at the listed
 * price (one for one, 003 R-210) says so; a missing one is "—", never zero.
 */
export default function MarketCap({
  marketCap,
  partial,
  assumed = false,
  sharesAsOf,
  missingClasses = [],
  assumedClasses = [],
  converted,
}: {
  marketCap: Money | null | undefined;
  partial: boolean;
  assumed?: boolean;
  sharesAsOf?: string | null;
  missingClasses?: readonly string[];
  assumedClasses?: readonly string[];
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
      {(assumed || assumedClasses.length > 0) && (
        <span className="text-xs text-muted">
          includes unlisted classes at the listed price{named(assumedClasses)}
        </span>
      )}
      {partial && (
        <span className="text-xs text-muted">
          partial: class not counted{named(missingClasses)}
        </span>
      )}
    </span>
  );
}
