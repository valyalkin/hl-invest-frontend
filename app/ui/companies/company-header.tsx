import type { CompanyDetail } from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyCompact,
  inactiveReasonLabel,
  scorecardLabel,
} from '@/app/lib/format';

const badge =
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1';
const EXCHANGE_NAMES = { XNYS: 'NYSE', XNAS: 'Nasdaq' } as const;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** "09-27" → "27 Sep". */
export function formatMonthDay(monthDay: string): string {
  const [month, day] = monthDay.split('-').map(Number);
  const name = month ? MONTHS[month - 1] : undefined;
  return name && day ? `${day} ${name}` : monthDay;
}

/** Name, listing, classification, size and status of one company (web-routes.md, US2). */
export default function CompanyHeader({ company }: { company: CompanyDetail }) {
  const primary =
    company.listingDetails.find((listing) => listing.primary) ??
    company.listingDetails[0];
  const former = company.listingDetails.flatMap(
    (listing) => listing.formerTickers,
  );
  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-2xl font-bold text-ink">
          {company.name}
        </h1>
        {primary && (
          <span className="text-ink-2">
            <span className="font-mono font-semibold">
              {primary.security.ticker}
            </span>{' '}
            <span className="text-muted">
              {EXCHANGE_NAMES[primary.security.exchange]}
            </span>
            <span className="sr-only"> (primary listing)</span>
          </span>
        )}
        <span
          className={`${badge} bg-brand-tint text-brand-strong ring-brand/30`}
        >
          {scorecardLabel(company.scorecardModel)} scorecard
        </span>
        {company.cyclical && (
          <span className={`${badge} bg-line-soft text-ink-2 ring-line`}>
            Cyclical
          </span>
        )}
      </div>

      {company.status === 'INACTIVE' && (
        <p
          role="status"
          className="rounded-md bg-warn-tint px-3 py-2 text-sm text-warn"
        >
          Inactive
          {company.inactiveSince &&
            ` since ${formatDate(company.inactiveSince)}`}
          {company.inactiveReason &&
            `: ${inactiveReasonLabel(company.inactiveReason)}`}
          ; no longer refreshed.
        </p>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr_auto_1fr]">
        <dt className="text-muted">Sector</dt>
        <dd>
          {company.sector ?? '—'}
          {company.sicCode !== null && company.sicCode !== undefined && (
            <span className="text-muted"> (SIC {company.sicCode})</span>
          )}
        </dd>
        <dt className="text-muted">Fiscal year ends</dt>
        <dd>
          {company.fiscalYearEnd ? formatMonthDay(company.fiscalYearEnd) : '—'}
        </dd>
        <dt className="text-muted">Public float</dt>
        <dd>
          {company.publicFloat ? (
            <>
              {formatMoneyCompact(company.publicFloat)}
              {company.publicFloatAsOf && (
                <span className="text-muted">
                  {' '}
                  as of {formatDate(company.publicFloatAsOf)}
                  {company.publicFloatSource === 'EDGAR' && ', SEC EDGAR'}
                </span>
              )}
            </>
          ) : (
            'Size unknown'
          )}
          {company.sizeBuffer && (
            <span className="text-warn"> · Below size threshold (kept)</span>
          )}
        </dd>
        <dt className="text-muted">Filings</dt>
        <dd>
          <a
            href={company.secFilingsUrl}
            className="text-brand-strong underline"
            target="_blank"
            rel="noreferrer"
          >
            SEC filing list
          </a>
        </dd>
        {former.length > 0 && (
          <>
            <dt className="text-muted">Former tickers</dt>
            <dd>
              {former
                .map(
                  (old) => `${old.ticker} (until ${formatDate(old.validTo)})`,
                )
                .join(', ')}
            </dd>
          </>
        )}
        {company.formerNames.length > 0 && (
          <>
            <dt className="text-muted">Former names</dt>
            <dd>{company.formerNames.join(', ')}</dd>
          </>
        )}
      </dl>
    </header>
  );
}
