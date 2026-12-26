import 'server-only';

import type { Route } from 'next';
import { notFound, redirect } from 'next/navigation';
import { authedFetch } from '@/app/lib/api';
import {
  ApiError,
  type CompanyDetail,
  type CompanyMarketMeasures,
  type CompanyQuery,
  type CompanySummaryPage,
  type CoverageCompanyPage,
  type CoverageIssue,
  type CoverageListingPage,
  type PriceIssue,
  type CoverageSummary,
  type FactTable,
  type JobRunPage,
  type JobStatusPage,
  type MetricPage,
  type PriceBasis,
  type PriceRange,
  type PriceSeries,
  UnauthenticatedError,
  type UniverseChangeKind,
  type UniverseChangePage,
  type UserProfile,
} from '@/app/lib/definitions';

type Page =
  | '/home'
  | '/data-status'
  | '/companies'
  | `/companies/${string}`
  | '/metrics'
  | '/settings';

/**
 * Every read is per user and never cached. A rejected or unusable token sends the user to sign in
 * again and back to the page they were on (US5); any other failure propagates to the segment's
 * error boundary.
 */
async function read<T>(
  page: Page,
  path: `/api/v1/${string}`,
  init?: RequestInit,
): Promise<T> {
  try {
    return await authedFetch<T>(path, init);
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      redirect(`/auth/login?returnTo=${page}` as Route);
    }
    throw error;
  }
}

/**
 * Creates or refreshes the caller's record and returns it (PUT /api/v1/users/me). 200 and 201 are
 * the same to the UI. Idempotent, so safe on every view of Home.
 */
export async function ensureMyProfile(
  page: Page = '/home',
): Promise<UserProfile> {
  return read<UserProfile>(page, '/api/v1/users/me', { method: 'PUT' });
}

/** Every registered job with its latest and last successful run (GET /api/v1/jobs). */
export async function fetchJobStatuses(): Promise<JobStatusPage> {
  return read<JobStatusPage>('/data-status', '/api/v1/jobs?size=50');
}

/** A job's 20 most recent runs, newest first. `jobId` is the `id` from fetchJobStatuses(). */
export async function fetchJobRuns(jobId: string): Promise<JobRunPage> {
  return read<JobRunPage>(
    '/data-status',
    `/api/v1/jobs/${encodeURIComponent(jobId)}/runs?size=20`,
  );
}

/** Page size of the Companies list. */
export const COMPANIES_PAGE_SIZE = 50;

/**
 * One page of the universe (GET /api/v1/companies). Only the params that are set are sent, so the
 * API's defaults (active, by name) apply otherwise.
 */
export async function fetchCompanies(
  query: CompanyQuery = {},
): Promise<CompanySummaryPage> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') {
      params.set(key, String(value));
    }
  }
  params.set('size', String(COMPANIES_PAGE_SIZE));
  return read<CompanySummaryPage>(
    '/companies',
    `/api/v1/companies?${params.toString()}`,
  );
}

/** A missing company (404) or a malformed id or date (400) is the not-found page (web-routes.md). */
async function readOrNotFound<T>(
  page: Page,
  path: `/api/v1/${string}`,
): Promise<T> {
  try {
    return await read<T>(page, path);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    ) {
      notFound();
    }
    throw error;
  }
}

/** One company with its listings and classification (GET /api/v1/companies/{id}). */
export async function fetchCompany(id: string): Promise<CompanyDetail> {
  const encoded = encodeURIComponent(id);
  return readOrNotFound<CompanyDetail>(
    `/companies/${encoded}`,
    `/api/v1/companies/${encoded}`,
  );
}

/**
 * The company's facts table (GET /api/v1/companies/{id}/facts), as known today or, with `asOf`
 * (YYYY-MM-DD), as known at the end of that day.
 */
export async function fetchCompanyFacts(
  id: string,
  asOf?: string,
): Promise<FactTable> {
  const encoded = encodeURIComponent(id);
  const query = asOf ? `?asOf=${encodeURIComponent(asOf)}` : '';
  return readOrNotFound<FactTable>(
    `/companies/${encoded}`,
    `/api/v1/companies/${encoded}/facts${query}`,
  );
}

/**
 * The company's stored market measures (GET /api/v1/companies/{id}/market-measures): today's, or
 * with `asOf` those of the latest trading day on or before it (003 FR-007a).
 */
export async function fetchCompanyMarketMeasures(
  id: string,
  asOf?: string,
): Promise<CompanyMarketMeasures> {
  const encoded = encodeURIComponent(id);
  const query = asOf ? `?asOf=${encodeURIComponent(asOf)}` : '';
  return readOrNotFound<CompanyMarketMeasures>(
    `/companies/${encoded}`,
    `/api/v1/companies/${encoded}/market-measures${query}`,
  );
}

/**
 * One listing's daily closes for the chart (GET /api/v1/listings/{id}/prices). `page` is the
 * company page the chart is on, for the sign-in round trip. Failures propagate: the price section
 * shows "Market data unavailable" instead of failing the page.
 */
export async function fetchListingPrices(
  page: `/companies/${string}`,
  listingId: string,
  range: PriceRange,
  basis: PriceBasis,
  asOf?: string,
): Promise<PriceSeries> {
  const params = new URLSearchParams({ range, basis });
  if (asOf) {
    params.set('asOf', asOf);
  }
  return read<PriceSeries>(
    page,
    `/api/v1/listings/${encodeURIComponent(listingId)}/prices?${params.toString()}`,
  );
}

/** Every fact's guide entry, in guide order (GET /api/v1/metrics; fewer than 100 facts). */
export async function fetchMetrics(
  page: Page = '/companies',
): Promise<MetricPage> {
  return read<MetricPage>(page, '/api/v1/metrics?size=100');
}

/** Coverage of the loaded fundamentals over active companies (GET /api/v1/coverage). */
export async function fetchCoverage(): Promise<CoverageSummary> {
  return read<CoverageSummary>('/data-status', '/api/v1/coverage');
}

/** Page size of a coverage drill-down list. */
export const COVERAGE_PAGE_SIZE = 50;

/** Active companies with one coverage issue, by name (GET /api/v1/coverage/companies). */
export async function fetchCoverageCompanies(
  issue: CoverageIssue,
  page = 0,
): Promise<CoverageCompanyPage> {
  const params = new URLSearchParams({
    issue,
    page: String(page),
    size: String(COVERAGE_PAGE_SIZE),
  });
  return read<CoverageCompanyPage>(
    '/data-status',
    `/api/v1/coverage/companies?${params.toString()}`,
  );
}

/** Live listings with one price-data issue (GET /api/v1/coverage/listings, 003 US5). */
export async function fetchCoverageListings(
  issue: PriceIssue,
  page = 0,
): Promise<CoverageListingPage> {
  const params = new URLSearchParams({
    issue,
    page: String(page),
    size: String(COVERAGE_PAGE_SIZE),
  });
  return read<CoverageListingPage>(
    '/data-status',
    `/api/v1/coverage/listings?${params.toString()}`,
  );
}

/** Page size of the universe review list. */
export const UNIVERSE_CHANGES_PAGE_SIZE = 100;

/**
 * The latest universe run's review list, optionally one kind (GET /api/v1/universe-changes,
 * 003 FR-014). Named like the other `fetch…` reads.
 */
export async function fetchUniverseChanges(
  kind?: UniverseChangeKind,
  page = 0,
): Promise<UniverseChangePage> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(UNIVERSE_CHANGES_PAGE_SIZE),
  });
  if (kind) {
    params.set('kind', kind);
  }
  return read<UniverseChangePage>(
    '/data-status',
    `/api/v1/universe-changes?${params.toString()}`,
  );
}
