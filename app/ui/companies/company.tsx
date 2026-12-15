import { connection } from 'next/server';
import { fetchCompany, fetchCompanyFacts, fetchMetrics } from '@/app/lib/data';
import AsOfPicker from '@/app/ui/companies/as-of-picker';
import CompanyHeader from '@/app/ui/companies/company-header';
import FactsTable from '@/app/ui/companies/facts-table';
import NotAdviceNotice from '@/app/ui/not-advice-notice';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Today as YYYY-MM-DD in UTC, the API's calendar for `asOf`. */
function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** A usable `asOf`: a date no later than today; anything else is today's view. */
export function parseAsOf(
  raw: string | string[] | undefined,
  today: string,
): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !DATE.test(value) || Number.isNaN(Date.parse(value))) {
    return undefined;
  }
  return value < today ? value : undefined;
}

/** The company page's body: header, as-of picker and facts table. Renders inside <Suspense>. */
export default async function Company({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ companyId }, query] = await Promise.all([params, searchParams]);
  // Today's date makes the render per request; say so before reading the clock.
  await connection();
  const today = todayUtc();
  const asOf = parseAsOf(query.asOf, today);
  const showAll = query.showAll === '1';
  const [company, table, metrics] = await Promise.all([
    fetchCompany(companyId),
    fetchCompanyFacts(companyId, asOf),
    fetchMetrics(`/companies/${companyId}`),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <CompanyHeader company={company} />
      <NotAdviceNotice />
      <AsOfPicker companyId={company.id} asOf={asOf} today={today} />
      <FactsTable
        companyId={company.id}
        table={table}
        metrics={metrics.items}
        scorecard={company.scorecardModel}
        showAll={showAll}
        asOf={asOf}
      />
    </div>
  );
}
