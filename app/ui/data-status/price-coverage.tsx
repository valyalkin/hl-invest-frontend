import type { Route } from 'next';
import Link from 'next/link';
import {
  PRICE_ISSUES,
  type CoverageListingPage,
  type CoverageSummary,
  type PriceIssue,
} from '@/app/lib/definitions';
import { formatDate } from '@/app/lib/format';
import StaleBadge from '@/app/ui/data-status/stale-badge';

const cell = 'px-3 py-2 text-left align-top';
const number = 'px-3 py-2 text-right font-mono tabular-nums';
const pageLink =
  'rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-2 hover:bg-line-soft focus-visible:outline-2 focus-visible:outline-brand';

export const PRICE_ISSUE_LABELS: Record<PriceIssue, string> = {
  STALE: 'Stale',
  GAPS: 'Gaps',
  FAILED_BARS: 'Failed bars',
  CORRECTIONS: 'Corrections (30 days)',
  SPLIT_MISMATCH: 'Split mismatches',
  HISTORY_LOADING: 'History loading',
  NOT_IN_PRICE_PROVIDER: 'Not in price provider',
  SYMBOL_PENDING: 'Symbol pending',
};

const EMPTY: Record<PriceIssue, string> = {
  STALE: 'No listing is stale.',
  GAPS: 'No listing has a gap.',
  FAILED_BARS: 'No listing has a failed bar.',
  CORRECTIONS: 'The provider corrected no bar in the last 30 days.',
  SPLIT_MISMATCH: 'Every split matches the share facts.',
  HISTORY_LOADING: 'Every listing has its history loaded.',
  NOT_IN_PRICE_PROVIDER: 'The price provider covers every listing.',
  SYMBOL_PENDING: 'No listing waits for a new provider symbol.',
};

export function priceIssueHref(issue: PriceIssue, page = 0): Route {
  const query =
    page > 0
      ? `?priceIssue=${issue}&pricePage=${page}`
      : `?priceIssue=${issue}`;
  return `/data-status${query}#price-coverage` as Route;
}

/** The `?priceIssue=` value, or the first tab when it is missing or unknown. */
export function parsePriceIssue(
  raw: string | string[] | undefined,
): PriceIssue {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return PRICE_ISSUES.find((issue) => issue === value) ?? 'STALE';
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-2xl font-semibold text-ink">
        {value.toLocaleString('en-US')}
      </dd>
    </div>
  );
}

function Freshness({ summary }: { summary: CoverageSummary }) {
  const { prices, fx } = summary;
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-2">
      <div className="flex gap-2">
        <dt>Latest trading day:</dt>
        <dd className="font-mono text-ink">
          {prices?.latestTradingDay ? formatDate(prices.latestTradingDay) : '—'}
        </dd>
      </div>
      <div className="flex items-center gap-2">
        <dt>Latest ECB rate:</dt>
        <dd className="flex items-center gap-2 font-mono text-ink">
          {fx?.latestRateDate ? formatDate(fx.latestRateDate) : '—'}
          {fx?.stale ? <StaleBadge /> : null}
        </dd>
      </div>
    </dl>
  );
}

function Listings({
  issue,
  listings,
}: {
  issue: PriceIssue;
  listings: CoverageListingPage;
}) {
  const { items, page } = listings;
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Price issues" className="flex flex-wrap gap-2">
        {PRICE_ISSUES.map((tab) => (
          <Link
            key={tab}
            href={priceIssueHref(tab)}
            aria-current={tab === issue ? 'page' : undefined}
            className={`rounded-full px-3 py-1 text-sm font-medium ring-1 focus-visible:outline-2 focus-visible:outline-brand ${
              tab === issue
                ? 'bg-brand-tint text-brand-strong ring-brand/30'
                : 'text-ink-2 ring-line hover:bg-line-soft'
            }`}
          >
            {PRICE_ISSUE_LABELS[tab]}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="text-ink-2">{EMPTY[issue]}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Listings: {PRICE_ISSUE_LABELS[issue]}
            </caption>
            <thead className="text-xs tracking-wide text-muted uppercase">
              <tr>
                <th scope="col" className={cell}>
                  Company
                </th>
                <th scope="col" className={cell}>
                  Ticker
                </th>
                <th scope="col" className={cell}>
                  Last valid bar
                </th>
                <th scope="col" className={number}>
                  Years
                </th>
                <th scope="col" className={number}>
                  Gap days
                </th>
                <th scope="col" className={number}>
                  Failed bars
                </th>
                <th scope="col" className={number}>
                  Corrections
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {items.map((listing) => (
                <tr key={listing.listingId}>
                  <th scope="row" className={`${cell} font-medium`}>
                    <Link
                      href={`/companies/${listing.companyId}` as Route}
                      className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      {listing.companyName}
                    </Link>
                  </th>
                  <td className={`${cell} font-mono font-semibold`}>
                    {listing.security.ticker}
                  </td>
                  <td className={cell}>
                    {listing.lastValidBarDate
                      ? formatDate(listing.lastValidBarDate)
                      : '—'}
                  </td>
                  <td className={number}>{listing.years ?? '—'}</td>
                  <td className={number}>{listing.gapDays}</td>
                  <td className={number}>{listing.failedBars}</td>
                  <td className={number}>{listing.corrections30d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {page.totalPages > 1 && (
        <nav
          aria-label="Price coverage pages"
          className="flex items-center gap-3"
        >
          {page.number > 0 && (
            <Link
              href={priceIssueHref(issue, page.number - 1)}
              className={pageLink}
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-ink-2">
            Page {page.number + 1} of {page.totalPages}
          </span>
          {page.number + 1 < page.totalPages && (
            <Link
              href={priceIssueHref(issue, page.number + 1)}
              className={pageLink}
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

/**
 * Price coverage on Data status (003 FR-021, FR-022): counts over live listings, the latest
 * trading day, ECB rate freshness, and one tab per issue listing the affected listings.
 */
export default function PriceCoverage({
  summary,
  issue,
  listings,
}: {
  summary: CoverageSummary;
  issue: PriceIssue;
  listings: CoverageListingPage;
}) {
  const prices = summary.prices;
  if (!prices || prices.listings === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-xl border border-line bg-surface p-6 text-ink-2">
          No price data yet. It appears after the first daily price run.
        </p>
        <Freshness summary={summary} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-6 sm:grid-cols-4">
        <Count label="Listings" value={prices.listings} />
        <Count label="With prices" value={prices.withPrices} />
        <Count
          label="10+ years or since listing"
          value={prices.tenYearsOrSinceListing}
        />
        <Count label="Stale" value={prices.stale} />
        <Count label="With gaps" value={prices.withGaps} />
        <Count label="Failed bars" value={prices.failedBars} />
        <Count label="Split mismatches" value={prices.splitMismatches} />
        <Count label="History loading" value={prices.historyLoading} />
      </dl>
      <Freshness summary={summary} />
      <Listings issue={issue} listings={listings} />
    </div>
  );
}
