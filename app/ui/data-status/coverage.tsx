import {
  fetchCoverage,
  fetchCoverageCompanies,
  fetchMetrics,
} from '@/app/lib/data';
import CoverageList, { parseIssue } from '@/app/ui/data-status/coverage-list';
import CoverageSummaryPanel from '@/app/ui/data-status/coverage-summary';

type SearchParams = Record<string, string | string[] | undefined>;

function parsePage(raw: string | string[] | undefined): number {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(value) && value > 0 ? value : 0;
}

/** The Coverage section of Data status (002 US3). Renders inside <Suspense>. */
export default async function Coverage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const issue = parseIssue(params.issue);
  const [summary, metrics, companies] = await Promise.all([
    fetchCoverage(),
    fetchMetrics('/data-status'),
    fetchCoverageCompanies(issue, parsePage(params.page)),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <CoverageSummaryPanel summary={summary} metrics={metrics.items} />
      {summary.loaded ? (
        <CoverageList issue={issue} companies={companies} />
      ) : null}
    </div>
  );
}
