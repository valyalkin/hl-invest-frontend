import type { Route } from 'next';
import Link from 'next/link';
import {
  COVERAGE_ISSUES,
  type CoverageCompanyPage,
  type CoverageIssue,
} from '@/app/lib/definitions';
import { formatDate } from '@/app/lib/format';
import StaleBadge from '@/app/ui/data-status/stale-badge';

const cell = 'px-3 py-2 text-left align-top';
const number = 'px-3 py-2 text-right font-mono tabular-nums';
const pageLink =
  'rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-2 hover:bg-line-soft focus-visible:outline-2 focus-visible:outline-brand';

export const ISSUE_LABELS: Record<CoverageIssue, string> = {
  SHORT_HISTORY: 'Under 10 years',
  GAPS: 'With gaps',
  STALE: 'Stale',
  SIZE_UNKNOWN: 'Size unknown',
};

const EMPTY: Record<CoverageIssue, string> = {
  SHORT_HISTORY: 'Every active company has 10 or more years of core facts.',
  GAPS: 'No active company has a gap.',
  STALE: 'No active company is stale.',
  SIZE_UNKNOWN: 'Every active company has a known size.',
};

export function issueHref(issue: CoverageIssue, page = 0): Route {
  const query = page > 0 ? `?issue=${issue}&page=${page}` : `?issue=${issue}`;
  return `/data-status${query}#coverage` as Route;
}

/** The `?issue=` value, or the first tab when it is missing or unknown. */
export function parseIssue(raw: string | string[] | undefined): CoverageIssue {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return COVERAGE_ISSUES.find((issue) => issue === value) ?? 'SHORT_HISTORY';
}

/** Drill-down: tabs in the URL, one page of companies with the selected issue (002 US3). */
export default function CoverageList({
  issue,
  companies,
}: {
  issue: CoverageIssue;
  companies: CoverageCompanyPage;
}) {
  const { items, page } = companies;
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Coverage issues" className="flex flex-wrap gap-2">
        {COVERAGE_ISSUES.map((tab) => (
          <Link
            key={tab}
            href={issueHref(tab)}
            aria-current={tab === issue ? 'page' : undefined}
            className={`rounded-full px-3 py-1 text-sm font-medium ring-1 focus-visible:outline-2 focus-visible:outline-brand ${
              tab === issue
                ? 'bg-brand-tint text-brand-strong ring-brand/30'
                : 'text-ink-2 ring-line hover:bg-line-soft'
            }`}
          >
            {ISSUE_LABELS[tab]}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="text-ink-2">{EMPTY[issue]}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Companies: {ISSUE_LABELS[issue]}
            </caption>
            <thead className="text-xs tracking-wide text-muted uppercase">
              <tr>
                <th scope="col" className={cell}>
                  Company
                </th>
                <th scope="col" className={cell}>
                  Ticker
                </th>
                <th scope="col" className={number}>
                  Min core years
                </th>
                <th scope="col" className={number}>
                  Gaps
                </th>
                <th scope="col" className={cell}>
                  Last fiscal year end
                </th>
                <th scope="col" className={cell}>
                  Last annual filing
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {items.map((company) => (
                <tr key={company.companyId}>
                  <th scope="row" className={`${cell} font-medium`}>
                    <Link
                      href={`/companies/${company.companyId}` as Route}
                      className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      {company.name}
                    </Link>
                  </th>
                  <td className={`${cell} font-mono font-semibold`}>
                    {company.primaryListing.ticker}
                  </td>
                  <td className={number}>{company.minCoreYears}</td>
                  <td className={number}>{company.gapCount}</td>
                  <td className={cell}>
                    {company.lastFiscalYearEnd
                      ? formatDate(company.lastFiscalYearEnd)
                      : '—'}
                  </td>
                  <td className={cell}>
                    <span className="flex flex-wrap items-center gap-2">
                      {company.lastAnnualFiledOn
                        ? formatDate(company.lastAnnualFiledOn)
                        : '—'}
                      {company.stale ? <StaleBadge /> : null}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {page.totalPages > 1 && (
        <nav aria-label="Coverage pages" className="flex items-center gap-3">
          {page.number > 0 && (
            <Link href={issueHref(issue, page.number - 1)} className={pageLink}>
              Previous
            </Link>
          )}
          <span className="text-sm text-ink-2">
            Page {page.number + 1} of {page.totalPages}
          </span>
          {page.number + 1 < page.totalPages && (
            <Link href={issueHref(issue, page.number + 1)} className={pageLink}>
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
