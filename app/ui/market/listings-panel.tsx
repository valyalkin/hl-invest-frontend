import type { ListingDetail, PrimaryChange } from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyCompact,
  formatMoneyPrice,
} from '@/app/lib/format';

const cell = 'px-3 py-2 text-left align-top';
const EXCHANGE_NAMES = { XNYS: 'NYSE', XNAS: 'Nasdaq' } as const;

/** Why a class is primary, in words (003 R-213). */
export const PRIMARY_REASONS = {
  MOST_TRADED: 'most traded over the last 63 trading days',
  SEC_FIRST_LISTED: 'first class the SEC lists; no trading data yet',
  ONLY_LISTING: 'the only listed class',
} as const;

const HISTORY = {
  LOADED: null,
  LOADING: 'History loading',
  NOT_IN_PRICE_PROVIDER: 'Not carried by the price provider',
} as const;

function Security({ security }: { security: ListingDetail['security'] }) {
  return (
    <>
      <span className="font-mono font-semibold">{security.ticker}</span>{' '}
      <span className="text-muted">{EXCHANGE_NAMES[security.exchange]}</span>
    </>
  );
}

/** Every switch once, oldest first: each change appears on both listings it involved. */
export function primaryHistory(
  listings: readonly ListingDetail[],
): PrimaryChange[] {
  const seen = new Map<string, PrimaryChange>();
  for (const change of listings.flatMap(
    (listing) => listing.primaryHistory ?? [],
  )) {
    const key = `${change.changedOn}|${change.previousSecurity.ticker}|${change.newSecurity.ticker}`;
    seen.set(key, change);
  }
  return [...seen.values()].sort((a, b) =>
    a.changedOn.localeCompare(b.changedOn),
  );
}

/**
 * The company's share classes (003 US2, web-routes.md): ticker, exchange, latest close, typical
 * daily traded value and which class is primary and why, then the primary history. Only shown when
 * the company has more than one live class.
 */
export default function ListingsPanel({
  listings,
}: {
  listings: readonly ListingDetail[];
}) {
  const live = listings.filter((listing) => !listing.delistedOn);
  if (live.length < 2) {
    return null;
  }
  const history = primaryHistory(listings);
  return (
    <section aria-labelledby="share-classes" className="flex flex-col gap-3">
      <h2
        id="share-classes"
        className="font-display text-lg font-semibold text-ink"
      >
        Share classes
      </h2>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <caption className="sr-only">Share classes</caption>
          <thead className="text-xs tracking-wide text-muted uppercase">
            <tr>
              <th scope="col" className={cell}>
                Class
              </th>
              <th scope="col" className={cell}>
                Ticker
              </th>
              <th scope="col" className={cell}>
                Latest close
              </th>
              <th scope="col" className={cell}>
                Typical daily traded value
              </th>
              <th scope="col" className={cell}>
                Primary
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {live.map((listing) => {
              const status = HISTORY[listing.historyStatus ?? 'LOADED'];
              return (
                <tr key={listing.id}>
                  <th scope="row" className={`${cell} font-medium`}>
                    {listing.shareClass ?? '—'}
                  </th>
                  <td className={cell}>
                    <Security security={listing.security} />
                  </td>
                  <td className={`${cell} tabular-nums`}>
                    {listing.latestClose ? (
                      <span className="flex flex-col">
                        {formatMoneyPrice(listing.latestClose)}
                        {listing.latestCloseDate && (
                          <span className="text-xs text-muted">
                            {formatDate(listing.latestCloseDate)}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-xs text-muted">
                        {status ?? '—'}
                      </span>
                    )}
                  </td>
                  <td className={`${cell} tabular-nums`}>
                    {listing.adtv ? formatMoneyCompact(listing.adtv) : '—'}
                  </td>
                  <td className={cell}>
                    {listing.primary ? (
                      <span className="flex flex-col">
                        <span className="font-semibold">Primary</span>
                        {listing.primaryReason && (
                          <span className="text-xs text-muted">
                            {PRIMARY_REASONS[listing.primaryReason]}
                          </span>
                        )}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {history.length > 0 && (
        <div className="flex flex-col gap-1 text-sm">
          <h3 className="font-semibold text-ink-2">Primary history</h3>
          <ul className="flex flex-col gap-1">
            {history.map((change) => (
              <li
                key={`${change.changedOn}-${change.newSecurity.ticker}`}
                className="text-ink-2"
              >
                {formatDate(change.changedOn)}:{' '}
                <Security security={change.previousSecurity} /> →{' '}
                <Security security={change.newSecurity} />
                {change.previousAdtv && change.newAdtv && (
                  <span className="text-muted">
                    {' '}
                    ({formatMoneyCompact(change.previousAdtv)} vs{' '}
                    {formatMoneyCompact(change.newAdtv)} a day)
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
