import type { Route } from 'next';
import Link from 'next/link';
import {
  companiesHref,
  isFiltered,
  parseCompanyQuery,
  type SearchParams,
} from '@/app/lib/company-query';
import { fetchCompanies, fetchJobStatuses } from '@/app/lib/data';
import CompaniesTable from '@/app/ui/companies/companies-table';
import CompanyFilters from '@/app/ui/companies/company-filters';

/** The worker job that builds the universe (002 contracts/worker-cli.md). */
const UNIVERSE_JOB = 'universe-refresh';

const pageLink =
  'rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-2 hover:bg-line-soft focus-visible:outline-2 focus-visible:outline-brand';

/**
 * The jobs are read only when the list is empty and unfiltered, to tell "never loaded" from
 * "nothing matches".
 */
async function universeNeverLoaded(): Promise<boolean> {
  const { items } = await fetchJobStatuses();
  const job = items.find((candidate) => candidate.name === UNIVERSE_JOB);
  return !job?.lastSuccessfulRun;
}

/** Filters, table and pagination for the URL's query. Renders inside <Suspense>. */
export default async function Companies({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const query = parseCompanyQuery(await searchParams);
  const { items, page } = await fetchCompanies(query);

  let body;
  if (items.length > 0) {
    body = <CompaniesTable companies={items} />;
  } else if (!isFiltered(query) && (await universeNeverLoaded())) {
    body = (
      <p className="text-ink-2">
        No companies loaded yet — see{' '}
        <Link href="/data-status" className="text-brand-strong underline">
          Data status
        </Link>
        .
      </p>
    );
  } else {
    body = <p className="text-ink-2">No companies match.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <CompanyFilters query={query} />
      <p className="text-sm text-muted" aria-live="polite">
        {page.totalElements === 1
          ? '1 company'
          : `${page.totalElements.toLocaleString('en-US')} companies`}
      </p>
      {body}
      {page.totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-3">
          {page.number > 0 && (
            <Link
              href={companiesHref(query, page.number - 1) as Route}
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
              href={companiesHref(query, page.number + 1) as Route}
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
