import type { Route } from 'next';
import Link from 'next/link';
import type { CompanySummary } from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyCompact,
  inactiveReasonLabel,
  scorecardLabel,
} from '@/app/lib/format';

const cell = 'px-3 py-2 text-left align-top';
const badge =
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1';

const EXCHANGE_NAMES = { XNYS: 'NYSE', XNAS: 'Nasdaq' } as const;

function Float({ company }: { company: CompanySummary }) {
  if (company.sizeUnknown || !company.publicFloat) {
    return (
      <span className={`${badge} bg-warn-tint text-warn ring-warn/30`}>
        Size unknown
      </span>
    );
  }
  return (
    <div className="flex flex-col">
      <span className="tabular-nums">
        {formatMoneyCompact(company.publicFloat)}
      </span>
      {company.publicFloatAsOf && (
        <span className="text-xs text-muted">
          as of {formatDate(company.publicFloatAsOf)}
        </span>
      )}
      {company.sizeBuffer && (
        <span className="text-xs text-warn">Below size threshold (kept)</span>
      )}
    </div>
  );
}

function Status({ company }: { company: CompanySummary }) {
  if (company.status === 'ACTIVE') {
    return <span>Active</span>;
  }
  return (
    <div className="flex flex-col">
      <span>Inactive</span>
      {company.inactiveReason && (
        <span className="text-xs text-muted">
          {inactiveReasonLabel(company.inactiveReason)}
          {company.inactiveSince &&
            ` since ${formatDate(company.inactiveSince)}`}
        </span>
      )}
    </div>
  );
}

/** One page of the universe (002 US1, contracts/web-routes.md `/companies`). */
export default function CompaniesTable({
  companies,
}: {
  companies: readonly CompanySummary[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-sm">
        <caption className="sr-only">Companies</caption>
        <thead className="text-xs tracking-wide text-muted uppercase">
          <tr>
            <th scope="col" className={cell}>
              Company
            </th>
            <th scope="col" className={cell}>
              Ticker
            </th>
            <th scope="col" className={cell}>
              Sector
            </th>
            <th scope="col" className={cell}>
              Scorecard
            </th>
            <th scope="col" className={cell}>
              Public float
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Years
            </th>
            <th scope="col" className={cell}>
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {companies.map((company) => {
            const listing = company.listings[0];
            return (
              <tr key={company.id}>
                <th scope="row" className={`${cell} font-medium`}>
                  <Link
                    href={`/companies/${company.id}` as Route}
                    className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    {company.name}
                  </Link>
                </th>
                <td className={cell}>
                  {listing ? (
                    <>
                      <span className="font-mono font-semibold">
                        {listing.ticker}
                      </span>{' '}
                      <span className="text-muted">
                        {EXCHANGE_NAMES[listing.exchange]}
                      </span>
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cell}>{company.sector ?? '—'}</td>
                <td className={cell}>
                  <div className="flex flex-wrap gap-1">
                    <span
                      className={`${badge} bg-brand-tint text-brand-strong ring-brand/30`}
                    >
                      {scorecardLabel(company.scorecardModel)}
                    </span>
                    {company.cyclical && (
                      <span
                        className={`${badge} bg-line-soft text-ink-2 ring-line`}
                      >
                        Cyclical
                      </span>
                    )}
                  </div>
                </td>
                <td className={cell}>
                  <Float company={company} />
                </td>
                <td className={`${cell} text-right tabular-nums`}>
                  {company.yearsAvailable ?? '—'}
                </td>
                <td className={cell}>
                  <Status company={company} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
