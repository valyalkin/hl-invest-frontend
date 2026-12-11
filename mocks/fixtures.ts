import type {
  CompanySummary,
  CompanySummaryPage,
  JobRun,
  JobRunPage,
  JobStatus,
  JobStatusPage,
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
