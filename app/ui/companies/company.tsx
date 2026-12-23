import { connection } from 'next/server';
import {
  fetchCompany,
  fetchCompanyFacts,
  fetchCompanyMarketMeasures,
  fetchListingPrices,
  fetchMetrics,
} from '@/app/lib/data';
import {
  ApiError,
  ApiUnavailableError,
  type CompanyDetail,
  type CompanyMarketMeasures,
  PRICE_BASES,
  PRICE_RANGES,
  type PriceBasis,
  type PriceRange,
  type PriceSeries,
} from '@/app/lib/definitions';
import AsOfPicker from '@/app/ui/companies/as-of-picker';
import CompanyHeader from '@/app/ui/companies/company-header';
import FactsTable from '@/app/ui/companies/facts-table';
import ListingsPanel from '@/app/ui/market/listings-panel';
import PriceSection from '@/app/ui/market/price-section';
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

function first(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

/** `?range=`, defaulting to 1Y. */
export function parseRange(raw: string | string[] | undefined): PriceRange {
  const value = first(raw);
  return PRICE_RANGES.find((range) => range === value) ?? '1Y';
}

/** `?basis=`, defaulting to ADJUSTED. */
export function parseBasis(raw: string | string[] | undefined): PriceBasis {
  const value = first(raw);
  return PRICE_BASES.find((basis) => basis === value) ?? 'ADJUSTED';
}

/** A market read that fails (other than a missing company) degrades the section, not the page. */
async function orNull<T>(read: Promise<T>): Promise<T | null> {
  try {
    return await read;
  } catch (error) {
    if (error instanceof ApiError || error instanceof ApiUnavailableError) {
      return null;
    }
    throw error;
  }
}

/** The primary listing's chart: the measured primary, else the company's live primary listing. */
function chartListing(
  company: CompanyDetail,
  measures: CompanyMarketMeasures | null,
): string | undefined {
  return (
    measures?.listings.find((listing) => listing.primary)?.listingId ??
    company.listingDetails.find(
      (listing) => listing.primary && !listing.delistedOn,
    )?.id
  );
}

/** The company page's body: header, as-of picker, price section and facts table. Renders inside <Suspense>. */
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
  const range = parseRange(query.range);
  const basis = parseBasis(query.basis);
  const [company, table, metrics, measures] = await Promise.all([
    fetchCompany(companyId),
    fetchCompanyFacts(companyId, asOf),
    fetchMetrics(`/companies/${companyId}`),
    orNull(fetchCompanyMarketMeasures(companyId, asOf)),
  ]);
  const listingId = chartListing(company, measures);
  const series: PriceSeries | null | undefined = listingId
    ? await orNull(
        fetchListingPrices(
          `/companies/${companyId}`,
          listingId,
          range,
          basis,
          asOf,
        ),
      )
    : undefined;
  return (
    <div className="flex flex-col gap-6">
      <CompanyHeader company={company} />
      <NotAdviceNotice />
      <AsOfPicker companyId={company.id} asOf={asOf} today={today} />
      <PriceSection
        company={company}
        measures={measures}
        series={series ?? undefined}
        chartEmpty={series === null ? 'UNAVAILABLE' : undefined}
        query={{
          asOf,
          showAll: first(query.showAll),
          range: first(query.range),
          basis: first(query.basis),
        }}
        range={range}
        basis={basis}
      />
      <ListingsPanel listings={company.listingDetails} />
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
