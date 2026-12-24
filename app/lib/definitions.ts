import type { components, operations } from '@/app/lib/api-schema';

/** One invalid field from a problem's `errors` array. */
export type FieldError = {
  /** Dotted field name, e.g. `date` or `amount.amount`. */
  field: string;
  /** JSON Pointer, e.g. `#/date`. */
  pointer?: string;
  code?: string;
  message: string;
};

/** What a problem body says beyond its status: the rule's `reason`, `details` and field `errors`. */
export type ProblemExtras = {
  reason?: string;
  details?: Readonly<Record<string, unknown>>;
  errors?: ReadonlyArray<FieldError>;
};

/**
 * A non-2xx answer from the API, carrying the problem's `type` URN and `traceId`, and what the UI
 * needs to word a message: `reason` (from `details.reason`), `details` and
 * `errors`.
 */
export class ApiError extends Error {
  readonly reason?: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly errors?: ReadonlyArray<FieldError>;

  constructor(
    readonly status: number,
    readonly type?: string,
    readonly traceId?: string,
    extras: ProblemExtras = {},
  ) {
    super(`API request failed with ${status}`);
    this.name = 'ApiError';
    this.reason = extras.reason;
    this.details = extras.details;
    this.errors = extras.errors;
  }
}

/** The API rejected the token, or there is no usable session: the user must sign in again. */
export class UnauthenticatedError extends ApiError {
  constructor(traceId?: string) {
    super(401, 'urn:problem:hl-invest:unauthenticated', traceId);
    this.name = 'UnauthenticatedError';
  }
}

/** The API did not answer in time, or could not be reached at all. */
export class ApiUnavailableError extends Error {
  constructor(options?: { cause?: unknown }) {
    super('The API is unavailable', options);
    this.name = 'ApiUnavailableError';
  }
}

type Schemas = components['schemas'];

/** The signed-in user's record, as returned by PUT /api/v1/users/me. Generated, never hand-written. */
export type UserProfile = Schemas['UserProfile'];

/** What the greeting and initials need. */
export type ProfileNames = Pick<UserProfile, 'displayName' | 'email'>;

/** The scheduled jobs on the Data status page (contracts/openapi.yaml). Generated, never hand-written. */
export type BaseCurrency = Schemas['BaseCurrency'];
export const BASE_CURRENCIES = [
  'USD',
  'CAD',
] as const satisfies readonly BaseCurrency[];
export type JobStatus = Schemas['JobStatus'];
export type JobStatusPage = Schemas['JobStatusPage'];
export type JobRun = Schemas['JobRun'];
export type JobRunPage = Schemas['JobRunPage'];
export type JobRunStatus = Schemas['JobRunStatus'];
export type RunCounts = Schemas['RunCounts'];

/** The US company universe (002 contracts/openapi.yaml). Generated, never hand-written. */
export type CompanySummary = Schemas['CompanySummary'];
export type CompanySummaryPage = Schemas['CompanySummaryPage'];
export type ExchangeMic = Schemas['ExchangeMic'];
export type ScorecardModel = Schemas['ScorecardModel'];
export type CompanyStatus = Schemas['CompanyStatus'];
export type InactiveReason = Schemas['InactiveReason'];
export type Money = Schemas['Money'];

export const COMPANY_SORTS = [
  'name,asc',
  'name,desc',
  'publicFloat,desc',
  'publicFloat,asc',
  'drawdown,asc',
  'drawdown,desc',
  'marketCap,desc',
  'marketCap,asc',
  'enterpriseValue,desc',
  'enterpriseValue,asc',
] as const;
export type CompanySort = (typeof COMPANY_SORTS)[number];

/** The Companies list's URL search params, as the API takes them (`listCompanies`). */
export type CompanyQuery = {
  q?: string;
  exchange?: ExchangeMic;
  scorecardModel?: ScorecardModel;
  cyclical?: boolean;
  status?: CompanyStatus;
  sort?: CompanySort;
  page?: number;
};

/** One company's page (002 US2). Generated, never hand-written. */
export type CompanyDetail = Schemas['CompanyDetail'];
export type ListingDetail = Schemas['Listing'];
export type FactTable = Schemas['FactTable'];
export type FactPeriod = Schemas['FactPeriod'];
export type FactRow = Schemas['FactRow'];
export type FactCell = Schemas['FactCell'];
export type FactValue = Schemas['FactValue'];
export type FactGap = Schemas['FactGap'];
export type MetricDefinition = Schemas['MetricDefinition'];
export type MetricPage = Schemas['MetricPage'];

/** Prices and market measures (003 US1). Generated, never hand-written. */
export type MarketSnapshot = Schemas['MarketSnapshot'];
export type EnterpriseValue = Schemas['EnterpriseValue'];
export type Converted = Schemas['Converted'];
export type ConvertedMoney = Schemas['ConvertedMoney'];
export type ListingMeasures = Schemas['ListingMeasures'];
export type CompanyMarketMeasures = Schemas['CompanyMarketMeasures'];
export type PriceSeries = Schemas['PriceSeries'];
export type PricePoint = Schemas['PricePoint'];
export type SplitEvent = Schemas['SplitEvent'];

export const PRICE_RANGES = ['1Y', '5Y', '10Y', 'MAX'] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];
export const PRICE_BASES = ['ADJUSTED', 'AS_TRADED'] as const;
export type PriceBasis = (typeof PRICE_BASES)[number];

/** Coverage on Data status (002 US3). Generated, never hand-written. */
export type CoverageSummary = Schemas['CoverageSummary'];
export type FactGapCount = Schemas['FactGapCount'];
export type CoverageCompany = Schemas['CoverageCompany'];
export type CoverageCompanyPage = Schemas['CoverageCompanyPage'];

// 003 US2: share classes and the universe review list.
export type PrimaryChange = Schemas['PrimaryChange'];
export type UniverseChange = Schemas['UniverseChange'];
export type UniverseChangePage = Schemas['UniverseChangePage'];
export type UniverseChangeKind = Schemas['UniverseChangeKind'];
export const UNIVERSE_CHANGE_KINDS = [
  'ADMITTED',
  'NOT_ADMITTED',
  'KEPT_BELOW_SIZE',
  'KEPT_BELOW_LIQUIDITY',
  'DROPPED',
  'REACTIVATED',
  'PRIMARY_CHANGED',
] as const satisfies readonly UniverseChangeKind[];
export type CoverageIssue = Schemas['CoverageIssue'];

// 003 US5: price and FX coverage.
export type PriceCoverage = Schemas['PriceCoverage'];
export type FxCoverage = Schemas['FxCoverage'];
export type CoverageListing = Schemas['CoverageListing'];
export type CoverageListingPage = Schemas['CoverageListingPage'];
export type PriceIssue =
  operations['listCoverageListings']['parameters']['query']['issue'];
/** The price-coverage tabs, in display order. */
export const PRICE_ISSUES = [
  'STALE',
  'GAPS',
  'FAILED_BARS',
  'CORRECTIONS',
  'SPLIT_MISMATCH',
  'HISTORY_LOADING',
  'NOT_IN_PRICE_PROVIDER',
  'SYMBOL_PENDING',
] as const satisfies readonly PriceIssue[];
export type OutcomeDetail = NonNullable<Schemas['JobRun']['outcomeDetail']>;

/** The drill-down tabs, in display order. */
export const COVERAGE_ISSUES: readonly CoverageIssue[] = [
  'SHORT_HISTORY',
  'GAPS',
  'STALE',
  'SIZE_UNKNOWN',
];
