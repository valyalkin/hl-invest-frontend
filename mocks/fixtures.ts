import type {
  CompanyDetail,
  CompanyMarketMeasures,
  EnterpriseValue,
  MarketSnapshot,
  PriceSeries,
  CoverageCompany,
  CoverageCompanyPage,
  CoverageListing,
  CoverageListingPage,
  CoverageSummary,
  CompanySummary,
  FactCell,
  FactTable,
  FactValue,
  MetricDefinition,
  MetricPage,
  CompanySummaryPage,
  JobRun,
  JobRunPage,
  JobStatus,
  JobStatusPage,
  UniverseChange,
  UniverseChangePage,
  UserProfile,
} from '@/app/lib/definitions';

/** Fixtures shaped like contracts/openapi.yaml's examples. */
export const profile: UserProfile = {
  id: '0b9f6c1e-3c1a-4f2e-9a57-2f1d6c2b8e11',
  displayName: 'Alex Example',
  email: 'alex@example.com',
  avatarUrl: 'https://lh3.googleusercontent.com/a/example',
  baseCurrency: 'USD',
  firstSeenAt: '2026-12-07T09:15:00Z',
  lastSeenAt: '2026-12-08T18:02:41Z',
};

export const HEARTBEAT_ID = '3f6c1a9e-2b47-4d8a-9e15-7c0b2d4f6a18';

export function run(overrides: Partial<JobRun> = {}): JobRun {
  return {
    id: '5f0a3c2e-8d41-4b7e-9c3a-1e2d3f4a5b6c',
    status: 'SUCCEEDED',
    startedAt: '2026-12-08T06:00:02Z',
    finishedAt: '2026-12-08T06:00:03Z',
    durationMs: 812,
    counts: { fetched: 0, rejected: 0, written: 0 },
    failureReason: null,
    workerVersion: '12-a1b2c3d',
    outcomeDetail: null,
    providerCalls: null,
    ...overrides,
  };
}

export const failedRun = run({
  id: '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
  status: 'FAILED',
  startedAt: '2026-12-09T06:00:02Z',
  finishedAt: '2026-12-09T06:00:07Z',
  durationMs: 5000,
  failureReason: 'Heartbeat failed: database unavailable',
});

export const runningRun = run({
  id: '8b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e',
  status: 'RUNNING',
  startedAt: '2026-12-09T06:00:02Z',
  finishedAt: null,
  durationMs: null,
});

export const timedOutRun = run({
  id: '9c3d4e5f-6a7b-4c8d-8e9f-1a2b3c4d5e6f',
  status: 'TIMED_OUT',
  startedAt: '2026-12-09T03:00:02Z',
  finishedAt: null,
  durationMs: null,
  failureReason: 'Timed out',
});

export function job(overrides: Partial<JobStatus> = {}): JobStatus {
  return {
    id: HEARTBEAT_ID,
    name: 'heartbeat',
    displayName: 'Heartbeat',
    staleAfter: 'PT48H',
    stale: false,
    latestRun: run(),
    lastSuccessfulRun: run(),
    ...overrides,
  };
}

export const jobStatusPage = (items: JobStatus[] = [job()]): JobStatusPage => ({
  items,
  page: { number: 0, size: 50, totalElements: items.length, totalPages: 1 },
});

export const jobRunPage = (items: JobRun[] = [run()]): JobRunPage => ({
  items,
  page: { number: 0, size: 20, totalElements: items.length, totalPages: 1 },
});

export const APPLE_ID = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';

export function company(
  overrides: Partial<CompanySummary> = {},
): CompanySummary {
  return {
    id: APPLE_ID,
    cik: 320193,
    name: 'Apple Inc.',
    listings: [{ exchange: 'XNAS', ticker: 'AAPL' }],
    sector: 'Electronic Computers',
    scorecardModel: 'GENERAL',
    cyclical: false,
    publicFloat: { amount: '2628553000000.00', currency: 'USD' },
    publicFloatAsOf: '2024-03-29',
    publicFloatSource: 'EDGAR',
    sizeUnknown: false,
    sizeBuffer: false,
    yearsAvailable: 17,
    status: 'ACTIVE',
    inactiveReason: null,
    inactiveSince: null,
    ...overrides,
  };
}

export const companyPage = (
  items: CompanySummary[] = [company()],
  page: Partial<CompanySummaryPage['page']> = {},
): CompanySummaryPage => ({
  items,
  page: {
    number: 0,
    size: 50,
    totalElements: items.length,
    totalPages: items.length ? 1 : 0,
    ...page,
  },
});

export function companyDetail(
  overrides: Partial<CompanyDetail> = {},
): CompanyDetail {
  return {
    ...company(),
    listingDetails: [
      {
        id: '0d3f1e2a-5b6c-4d7e-8f90-1a2b3c4d5e6f',
        security: { exchange: 'XNAS', ticker: 'AAPL' },
        currency: 'USD',
        primary: true,
        listedFrom: '2026-12-01',
        delistedOn: null,
        formerTickers: [],
      },
    ],
    formerNames: ['APPLE COMPUTER INC'],
    country: 'US',
    reportingStandard: 'US_GAAP',
    sicCode: 3571,
    fiscalYearEnd: '09-27',
    universeRulesVersion: 'universe-rules@1.0.0',
    factRulesVersion: 'fact-rules@1.0.1',
    firstSeenAt: '2026-12-08T02:00:00Z',
    factsLoadedAt: '2026-12-08T04:00:00Z',
    secFilingsUrl:
      'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=10-K',
    ...overrides,
  };
}

const FILING_2024 = {
  accessionNumber: '0000320193-24-000123',
  form: '10-K' as const,
  filedOn: '2024-11-01',
  url: 'https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/',
};
const FILING_2023 = {
  accessionNumber: '0000320193-23-000106',
  form: '10-K' as const,
  filedOn: '2023-11-03',
  url: 'https://www.sec.gov/Archives/edgar/data/320193/000032019323000106/',
};

export function factValue(overrides: Partial<FactValue> = {}): FactValue {
  return {
    value: '391035000000',
    unit: 'USD',
    currency: 'USD',
    concept: 'us-gaap:RevenueFromContractWithCustomerExcludingAssessedTax',
    fallback: false,
    source: 'EDGAR',
    derivedFrom: null,
    changeKind: 'ORIGINAL',
    filing: FILING_2024,
    ...overrides,
  };
}

export function valueCell(
  overrides: Partial<FactCell> = {},
  current: Partial<FactValue> = {},
): FactCell {
  return {
    periodIndex: 0,
    status: 'VALUE',
    current: factValue(current),
    restated: false,
    splitAdjusted: false,
    history: [],
    gap: null,
    ...overrides,
  };
}

export { FILING_2023, FILING_2024 };

/** Apple, FY2024 and FY2023: revenue, a restated net income, a split-adjusted share count, a gap. */
export function factTable(overrides: Partial<FactTable> = {}): FactTable {
  return {
    companyId: APPLE_ID,
    asOf: '2026-12-11',
    currentView: true,
    factRulesVersion: 'fact-rules@1.0.1',
    periods: [
      {
        fiscalYear: 2024,
        kind: 'ANNUAL',
        periodStart: '2023-10-01',
        periodEnd: '2024-09-28',
      },
      {
        fiscalYear: 2023,
        kind: 'ANNUAL',
        periodStart: '2022-09-25',
        periodEnd: '2023-09-30',
      },
    ],
    rows: [
      {
        factKey: 'revenue',
        primaryConcept:
          'us-gaap:RevenueFromContractWithCustomerExcludingAssessedTax',
        cells: [
          valueCell({ periodIndex: 0 }),
          valueCell(
            { periodIndex: 1 },
            { value: '383285000000', filing: FILING_2023 },
          ),
        ],
      },
      {
        factKey: 'net_income',
        primaryConcept: 'us-gaap:NetIncomeLoss',
        cells: [
          valueCell(
            {
              periodIndex: 1,
              restated: true,
              history: [
                factValue({
                  value: '96995000000',
                  concept: 'us-gaap:NetIncomeLoss',
                  filing: FILING_2023,
                }),
              ],
            },
            {
              value: '96900000000',
              concept: 'us-gaap:NetIncomeLoss',
              changeKind: 'RESTATEMENT',
            },
          ),
        ],
      },
      {
        factKey: 'diluted_shares',
        primaryConcept:
          'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
        cells: [
          valueCell(
            {
              periodIndex: 1,
              splitAdjusted: true,
              history: [
                factValue({
                  value: '3850000000',
                  unit: 'shares',
                  currency: null,
                  concept:
                    'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
                  filing: FILING_2023,
                }),
              ],
            },
            {
              value: '15400000000',
              unit: 'shares',
              currency: null,
              concept:
                'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
              changeKind: 'SPLIT',
            },
          ),
        ],
      },
      {
        factKey: 'goodwill',
        primaryConcept: null,
        cells: [
          {
            periodIndex: 0,
            status: 'GAP',
            current: null,
            restated: false,
            splitAdjusted: false,
            history: [],
            gap: {
              reason: 'FAILED_CHECK',
              checkName: 'NON_NEGATIVE',
              rawValue: '-5',
              rawUnit: 'USD',
              filing: FILING_2024,
            },
          },
        ],
      },
    ],
    ...overrides,
  };
}

export function metric(
  overrides: Partial<MetricDefinition> = {},
): MetricDefinition {
  return {
    key: 'revenue',
    name: 'Revenue',
    statementGroup: 'INCOME_STATEMENT',
    sortOrder: 10,
    shortMeaning: 'Money from selling goods and services.',
    explanation: 'Total sales for the year.',
    feeds: 'Growth, margins.',
    scorecards: ['GENERAL', 'BANK', 'INSURANCE', 'REIT'],
    unitKind: 'MONEY',
    optional: false,
    ...overrides,
  };
}

export const METRICS: MetricDefinition[] = [
  metric(),
  metric({
    key: 'net_income',
    name: 'Net income',
    sortOrder: 90,
    shortMeaning: 'Profit after every cost and tax.',
  }),
  metric({
    key: 'goodwill',
    name: 'Goodwill',
    statementGroup: 'BALANCE_SHEET',
    sortOrder: 15,
    optional: true,
    shortMeaning: 'Price paid for acquisitions above their assets.',
  }),
  metric({
    key: 'diluted_shares',
    name: 'Diluted shares',
    statementGroup: 'SHARES',
    sortOrder: 10,
    unitKind: 'SHARES',
    shortMeaning: 'Average shares including options.',
  }),
  metric({
    key: 'net_interest_income',
    name: 'Net interest income',
    statementGroup: 'FINANCIALS',
    sortOrder: 10,
    scorecards: ['BANK'],
    shortMeaning: 'Interest earned minus interest paid.',
  }),
];

export const metricPage = (
  items: MetricDefinition[] = METRICS,
): MetricPage => ({
  items,
  page: { number: 0, size: 100, totalElements: items.length, totalPages: 1 },
});

export const JPM_ID = '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d';

export function coverageSummary(
  overrides: Partial<CoverageSummary> = {},
): CoverageSummary {
  return {
    loaded: true,
    activeCompanies: 1487,
    companiesWithTenYears: 1121,
    shortHistoryCompanies: 366,
    staleCompanies: 9,
    sizeUnknownCompanies: 3,
    gapsByFact: [
      {
        factKey: 'net_interest_income',
        notReported: 812,
        noMappedLine: 140,
        failedCheck: 0,
      },
      { factKey: 'revenue', notReported: 0, noMappedLine: 95, failedCheck: 2 },
    ],
    computedAt: '2026-12-13T04:41:07Z',
    prices: {
      listings: 1612,
      withPrices: 1598,
      tenYearsOrSinceListing: 1590,
      stale: 2,
      withGaps: 4,
      failedBars: 1,
      corrections30d: 3,
      splitMismatches: 1,
      historyLoading: 14,
      latestTradingDay: '2026-12-18',
    },
    fx: { latestRateDate: '2026-12-18', stale: false },
    ...overrides,
  };
}

export const HALTED_ID = '5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f';

export function coverageListing(
  overrides: Partial<CoverageListing> = {},
): CoverageListing {
  return {
    listingId: '6d7e8f9a-0b1c-4d2e-9f3a-4b5c6d7e8f9a',
    companyId: HALTED_ID,
    companyName: 'Halted Industries Inc.',
    security: { exchange: 'XNYS', ticker: 'HALT' },
    historyStatus: 'LOADED',
    firstBarDate: '2007-01-03',
    lastValidBarDate: '2026-12-04',
    years: '19.9',
    gapDays: 10,
    failedBars: 0,
    corrections30d: 0,
    splitMismatch: false,
    ...overrides,
  };
}

export const coverageListingPage = (
  items: CoverageListing[] = [coverageListing()],
  totalElements = items.length,
): CoverageListingPage => ({
  items,
  page: {
    number: 0,
    size: 50,
    totalElements,
    totalPages: Math.ceil(totalElements / 50),
  },
});

export const emptyCoverage = (): CoverageSummary =>
  coverageSummary({
    loaded: false,
    activeCompanies: 0,
    companiesWithTenYears: 0,
    shortHistoryCompanies: 0,
    staleCompanies: 0,
    sizeUnknownCompanies: 0,
    gapsByFact: [],
    computedAt: null,
  });

export function coverageCompany(
  overrides: Partial<CoverageCompany> = {},
): CoverageCompany {
  return {
    companyId: JPM_ID,
    name: 'JPMorgan Chase & Co.',
    primaryListing: { exchange: 'XNYS', ticker: 'JPM' },
    scorecardModel: 'BANK',
    minCoreYears: 7,
    gapCount: 2,
    lastFiscalYearEnd: '2024-12-31',
    lastAnnualFiledOn: '2025-02-14',
    stale: true,
    ...overrides,
  };
}

export const coverageCompanyPage = (
  items: CoverageCompany[] = [coverageCompany()],
  totalElements = items.length,
): CoverageCompanyPage => ({
  items,
  page: {
    number: 0,
    size: 50,
    totalElements,
    totalPages: Math.ceil(totalElements / 50),
  },
});

/** Apple's primary listing, as in companyDetail(). */
export const AAPL_LISTING_ID = '0d3f1e2a-5b6c-4d7e-8f90-1a2b3c4d5e6f';

export function enterpriseValue(
  overrides: Partial<EnterpriseValue> = {},
): EnterpriseValue {
  return {
    status: 'VALUE',
    value: { amount: '3125600000000.00', currency: 'USD' },
    reason: null,
    totalDebt: { amount: '96700000000.00', currency: 'USD' },
    cash: { amount: '29900000000.00', currency: 'USD' },
    debtFiscalYear: 2024,
    cashFiscalYear: 2024,
    debtReviewedNone: false,
    note: 'Excludes operating leases, preferred equity and minority interests',
    ...overrides,
  };
}

/** The Companies list's `market` (company_market_latest). */
export function marketSnapshot(
  overrides: Partial<MarketSnapshot> = {},
): MarketSnapshot {
  return {
    tradeDate: '2026-12-21',
    close: { amount: '210.540000', currency: 'USD' },
    drawdown: '-0.321456',
    high52w: { amount: '310.270000', currency: 'USD' },
    high52wDate: '2026-02-10',
    highWindow: 'FULL',
    marketCap: { amount: '3058800000000.00', currency: 'USD' },
    marketCapPartial: false,
    marketCapAssumed: false,
    enterpriseValue: enterpriseValue(),
    adtv: { amount: '11200000000.00', currency: 'USD' },
    stale: false,
    source: 'EODHD',
    retrievedAt: '2026-12-22T01:42:10Z',
    rulesVersion: 'market-rules@1.0.0',
    ...overrides,
  };
}

/** GET /companies/{id}/market-measures for Apple today. */
export function marketMeasures(
  overrides: Partial<CompanyMarketMeasures> = {},
): CompanyMarketMeasures {
  return {
    companyId: APPLE_ID,
    asOf: '2026-12-22',
    tradeDate: '2026-12-21',
    listings: [
      {
        listingId: AAPL_LISTING_ID,
        security: { exchange: 'XNAS', ticker: 'AAPL' },
        primary: true,
        tradeDate: '2026-12-21',
        close: { amount: '210.540000', currency: 'USD' },
        drawdown: '-0.321456',
        high52w: { amount: '310.270000', currency: 'USD' },
        high52wDate: '2026-02-10',
        highWindow: 'FULL',
        adtv: { amount: '11200000000.00', currency: 'USD' },
        rulesVersion: 'market-rules@1.0.0',
      },
    ],
    marketCap: { amount: '3058800000000.00', currency: 'USD' },
    marketCapPartial: false,
    missingClasses: [],
    assumedClasses: [],
    sharesAsOf: '2024-10-18',
    enterpriseValue: enterpriseValue(),
    stale: false,
    rulesVersion: 'market-rules@1.0.0',
    note: null,
    ...overrides,
  };
}

/** GET /listings/{id}/prices: Apple around its 2020-08-31 4:1 split, adjusted. */
export function priceSeries(overrides: Partial<PriceSeries> = {}): PriceSeries {
  return {
    listingId: AAPL_LISTING_ID,
    security: { exchange: 'XNAS', ticker: 'AAPL' },
    currency: 'USD',
    basis: 'ADJUSTED',
    basisDate: '2020-12-31',
    range: '1Y',
    points: [
      { date: '2020-08-27', close: '125.010000' },
      { date: '2020-08-28', close: '124.807500' },
      { date: '2020-08-31', close: '129.040000' },
      { date: '2020-12-28', close: '136.690000' },
      { date: '2020-12-31', close: '132.690000' },
    ],
    splits: [{ effectiveDate: '2020-08-31', ratio: '4:1' }],
    high52w: '136.690000',
    high52wDate: '2020-12-28',
    excludedBars: 0,
    source: 'EODHD',
    retrievedAt: '2026-12-22T01:42:10Z',
    ...overrides,
  };
}

/** Alphabet's two listed classes (003 US2): GOOGL primary by trading, GOOG still loading. */
export const GOOGL_LISTING_ID = '1e2f3a4b-5c6d-4e7f-8091-a2b3c4d5e6f7';
export const GOOG_LISTING_ID = '2f3a4b5c-6d7e-4f80-91a2-b3c4d5e6f708';

const ALPHABET_SWITCH = {
  changedOn: '2026-12-14',
  previousSecurity: { exchange: 'XNAS' as const, ticker: 'GOOG' },
  newSecurity: { exchange: 'XNAS' as const, ticker: 'GOOGL' },
  previousAdtv: { amount: '2800000000.00', currency: 'USD' },
  newAdtv: { amount: '3100000000.00', currency: 'USD' },
};

export function alphabetListings(): CompanyDetail['listingDetails'] {
  return [
    {
      id: GOOGL_LISTING_ID,
      security: { exchange: 'XNAS', ticker: 'GOOGL' },
      currency: 'USD',
      primary: true,
      listedFrom: '2007-01-03',
      delistedOn: null,
      formerTickers: [],
      securityType: 'COMMON_STOCK',
      shareClass: 'Class A',
      latestClose: { amount: '172.500000', currency: 'USD' },
      latestCloseDate: '2026-12-18',
      adtv: { amount: '3100000000.00', currency: 'USD' },
      adtvAsOf: '2026-12-18',
      adtvRulesVersion: 'market-rules@1.0.0',
      primaryReason: 'MOST_TRADED',
      historyStatus: 'LOADED',
      primaryHistory: [ALPHABET_SWITCH],
    },
    {
      id: GOOG_LISTING_ID,
      security: { exchange: 'XNAS', ticker: 'GOOG' },
      currency: 'USD',
      primary: false,
      listedFrom: '2014-04-03',
      delistedOn: null,
      formerTickers: [],
      securityType: 'COMMON_STOCK',
      shareClass: 'Class C',
      latestClose: null,
      latestCloseDate: null,
      adtv: null,
      adtvAsOf: null,
      adtvRulesVersion: null,
      primaryReason: 'SEC_FIRST_LISTED',
      historyStatus: 'LOADING',
      primaryHistory: [ALPHABET_SWITCH],
    },
  ];
}

export const UNIVERSE_RUN_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

export function universeChange(
  overrides: Partial<UniverseChange> = {},
): UniverseChange {
  return {
    cik: 1742924,
    companyId: null,
    name: 'The Real Brokerage Inc.',
    kind: 'NOT_ADMITTED',
    rule: 'LIQUIDITY',
    measuredValue: { amount: '8412345.50', currency: 'USD' },
    threshold: { amount: '10000000.00', currency: 'USD' },
    belowSince: null,
    ...overrides,
  };
}

export const universeChangePage = (
  items: UniverseChange[] = [universeChange()],
  jobRunId: string | null = UNIVERSE_RUN_ID,
): UniverseChangePage => ({
  jobRunId,
  items,
  page: {
    number: 0,
    size: 100,
    totalElements: items.length,
    totalPages: items.length ? 1 : 0,
  },
});
