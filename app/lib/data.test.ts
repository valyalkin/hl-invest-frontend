import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/mocks/server';
import {
  ensureMyProfile,
  fetchCompanies,
  fetchCompany,
  fetchCompanyFacts,
  fetchCompanyMarketMeasures,
  fetchListingPrices,
  fetchMetrics,
  fetchCoverage,
  fetchCoverageCompanies,
  fetchJobRuns,
  fetchJobStatuses,
  fetchUniverseChanges,
} from '@/app/lib/data';
import { ApiError, ApiUnavailableError } from '@/app/lib/definitions';
import {
  AAPL_LISTING_ID,
  APPLE_ID,
  HEARTBEAT_ID,
  companyDetail,
  companyPage,
  coverageCompanyPage,
  coverageSummary,
  factTable,
  metricPage,
  jobRunPage,
  jobStatusPage,
  marketMeasures,
  priceSeries,
  profile,
  universeChangePage,
} from '@/mocks/fixtures';

const { getAccessToken, redirect, notFound } = vi.hoisted(() => ({
  getAccessToken: vi.fn(async () => 'test-token'),
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/app/lib/auth', () => ({ getAccessToken }));
vi.mock('next/navigation', () => ({ redirect, notFound }));

const API = 'http://api.test/api/v1';

type Seen = { method: string; url: URL; auth: string | null };
const capture = (request: Request): Seen => ({
  method: request.method,
  url: new URL(request.url),
  auth: request.headers.get('authorization'),
});

describe('ensureMyProfile', () => {
  it.each([200, 201])('returns the profile on %i', async (status) => {
    server.use(
      http.put(`${API}/users/me`, () => HttpResponse.json(profile, { status })),
    );
    await expect(ensureMyProfile()).resolves.toEqual(profile);
  });

  it('uses PUT with the bearer token', async () => {
    let seen: Seen | undefined;
    server.use(
      http.put(`${API}/users/me`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(profile);
      }),
    );
    await ensureMyProfile();
    expect(seen?.method).toBe('PUT');
    expect(seen?.auth).toBe('Bearer test-token');
  });
});

describe('fetchJobStatuses', () => {
  it('asks for up to 50 jobs with the bearer token and returns the page', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/jobs`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(jobStatusPage());
      }),
    );
    await expect(fetchJobStatuses()).resolves.toEqual(jobStatusPage());
    expect(seen?.url.searchParams.get('size')).toBe('50');
    expect(seen?.auth).toBe('Bearer test-token');
  });
});

describe('fetchJobRuns', () => {
  it('asks for the job’s 20 latest runs by id', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/jobs/:jobId/runs`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(jobRunPage());
      }),
    );
    await expect(fetchJobRuns(HEARTBEAT_ID)).resolves.toEqual(jobRunPage());
    expect(seen?.url.pathname).toBe(`/api/v1/jobs/${HEARTBEAT_ID}/runs`);
    expect(seen?.url.searchParams.get('size')).toBe('20');
    expect(seen?.auth).toBe('Bearer test-token');
  });
});

describe('failures (US5)', () => {
  const unauthorized = () =>
    HttpResponse.json(
      { type: 'urn:problem:hl-invest:unauthenticated', traceId: 't-1' },
      { status: 401 },
    );

  it.each([
    ['ensureMyProfile', () => ensureMyProfile(), '/home'],
    ['fetchJobStatuses', () => fetchJobStatuses(), '/data-status'],
    ['fetchJobRuns', () => fetchJobRuns(HEARTBEAT_ID), '/data-status'],
  ])(
    'a 401 from %s signs the user in again and back to %s',
    async (_name, call, page) => {
      server.use(
        http.put(`${API}/users/me`, unauthorized),
        http.get(`${API}/jobs`, unauthorized),
        http.get(`${API}/jobs/:jobId/runs`, unauthorized),
      );
      await expect(call()).rejects.toThrow('NEXT_REDIRECT');
      expect(redirect).toHaveBeenCalledWith(`/auth/login?returnTo=${page}`);
    },
  );

  it('a 500 propagates as an ApiError with its traceId', async () => {
    server.use(
      http.get(`${API}/jobs`, () =>
        HttpResponse.json(
          { type: 'urn:problem:hl-invest:internal-error', traceId: 'abc' },
          { status: 500 },
        ),
      ),
    );
    const error = await fetchJobStatuses().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).traceId).toBe('abc');
    expect(redirect).not.toHaveBeenCalled();
  });

  it('a timeout propagates as ApiUnavailableError', async () => {
    server.use(
      http.put(`${API}/users/me`, async () => {
        await delay(1000);
        return HttpResponse.json(profile);
      }),
    );
    await expect(ensureMyProfile()).rejects.toBeInstanceOf(ApiUnavailableError);
  });

  it('a refused connection propagates as ApiUnavailableError', async () => {
    server.use(http.get(`${API}/jobs/:jobId/runs`, () => HttpResponse.error()));
    await expect(fetchJobRuns(HEARTBEAT_ID)).rejects.toBeInstanceOf(
      ApiUnavailableError,
    );
  });
});

describe('fetchCompanies', () => {
  it('sends only the set params plus the page size, with the bearer token', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/companies`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(companyPage());
      }),
    );
    await expect(
      fetchCompanies({ q: 'goog', cyclical: false, exchange: undefined }),
    ).resolves.toEqual(companyPage());
    expect(Object.fromEntries(seen?.url.searchParams ?? [])).toEqual({
      q: 'goog',
      cyclical: 'false',
      size: '50',
    });
    expect(seen?.auth).toBe('Bearer test-token');
  });

  it('sends the user back to sign in, returning to /companies, on a 401', async () => {
    server.use(
      http.get(`${API}/companies`, () =>
        HttpResponse.json(
          { type: 'urn:problem:hl-invest:unauthenticated', status: 401 },
          { status: 401 },
        ),
      ),
    );
    await expect(fetchCompanies()).rejects.toThrow(
      'NEXT_REDIRECT /auth/login?returnTo=/companies',
    );
  });
});

const problem = (status: number) =>
  HttpResponse.json(
    { type: 'urn:problem:hl-invest:x', status },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );

describe('fetchCompany', () => {
  it('reads one company by id', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/companies/:companyId`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(companyDetail());
      }),
    );
    await expect(fetchCompany(APPLE_ID)).resolves.toEqual(companyDetail());
    expect(seen?.url.pathname).toBe(`/api/v1/companies/${APPLE_ID}`);
    expect(seen?.auth).toBe('Bearer test-token');
  });

  it.each([404, 400])('renders the not-found page on a %i', async (status) => {
    server.use(http.get(`${API}/companies/:companyId`, () => problem(status)));
    await expect(fetchCompany('nope')).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('sends the user back to sign in, returning to the company page, on a 401', async () => {
    server.use(http.get(`${API}/companies/:companyId`, () => problem(401)));
    await expect(fetchCompany(APPLE_ID)).rejects.toThrow(
      `NEXT_REDIRECT /auth/login?returnTo=/companies/${APPLE_ID}`,
    );
  });

  it('lets a server error reach the error boundary', async () => {
    server.use(http.get(`${API}/companies/:companyId`, () => problem(500)));
    await expect(fetchCompany(APPLE_ID)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchCompanyFacts', () => {
  it('reads today’s facts without asOf, and passes asOf when set', async () => {
    const seen: Seen[] = [];
    server.use(
      http.get(`${API}/companies/:companyId/facts`, ({ request }) => {
        seen.push(capture(request));
        return HttpResponse.json(factTable());
      }),
    );
    await expect(fetchCompanyFacts(APPLE_ID)).resolves.toEqual(factTable());
    await fetchCompanyFacts(APPLE_ID, '2024-06-30');
    expect(seen[0]?.url.search).toBe('');
    expect(seen[1]?.url.searchParams.get('asOf')).toBe('2024-06-30');
  });

  it('renders the not-found page on a 404', async () => {
    server.use(
      http.get(`${API}/companies/:companyId/facts`, () => problem(404)),
    );
    await expect(fetchCompanyFacts(APPLE_ID)).rejects.toThrow('NEXT_NOT_FOUND');
  });
});

describe('fetchMetrics', () => {
  it('reads every guide entry in one page', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/metrics`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(metricPage());
      }),
    );
    await expect(fetchMetrics()).resolves.toEqual(metricPage());
    expect(seen?.url.searchParams.get('size')).toBe('100');
  });
});

describe('fetchCoverage', () => {
  it('reads the summary', async () => {
    await expect(fetchCoverage()).resolves.toEqual(coverageSummary());
  });

  it('a rejected token signs in again and returns to Data status', async () => {
    server.use(
      http.get(
        `${API}/coverage`,
        () => new HttpResponse(null, { status: 401 }),
      ),
    );
    await expect(fetchCoverage()).rejects.toThrow(
      'NEXT_REDIRECT /auth/login?returnTo=/data-status',
    );
  });
});

describe('fetchCoverageCompanies', () => {
  it('sends the issue, page and page size', async () => {
    let seen: Seen | undefined;
    server.use(
      http.get(`${API}/coverage/companies`, ({ request }) => {
        seen = capture(request);
        return HttpResponse.json(coverageCompanyPage());
      }),
    );
    await expect(fetchCoverageCompanies('STALE', 2)).resolves.toEqual(
      coverageCompanyPage(),
    );
    expect(seen?.url.searchParams.get('issue')).toBe('STALE');
    expect(seen?.url.searchParams.get('page')).toBe('2');
    expect(seen?.url.searchParams.get('size')).toBe('50');
  });
});

describe('fetchCompanyMarketMeasures', () => {
  it('reads today without asOf, and passes asOf when set', async () => {
    const seen: Seen[] = [];
    server.use(
      http.get(`${API}/companies/:companyId/market-measures`, ({ request }) => {
        seen.push(capture(request));
        return HttpResponse.json(marketMeasures());
      }),
    );

    await expect(fetchCompanyMarketMeasures(APPLE_ID)).resolves.toEqual(
      marketMeasures(),
    );
    await fetchCompanyMarketMeasures(APPLE_ID, '2020-03-23');

    expect(seen[0]?.url.pathname).toBe(
      `/api/v1/companies/${APPLE_ID}/market-measures`,
    );
    expect(seen[0]?.url.search).toBe('');
    expect(seen[1]?.url.searchParams.get('asOf')).toBe('2020-03-23');
    expect(seen[0]?.auth).toBe('Bearer test-token');
  });

  it('renders the not-found page on a 404', async () => {
    server.use(
      http.get(`${API}/companies/:companyId/market-measures`, () =>
        HttpResponse.json({ status: 404 }, { status: 404 }),
      ),
    );
    await expect(fetchCompanyMarketMeasures(APPLE_ID)).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );
  });
});

describe('fetchListingPrices', () => {
  it('sends range, basis and asOf for the listing', async () => {
    const seen: Seen[] = [];
    server.use(
      http.get(`${API}/listings/:listingId/prices`, ({ request }) => {
        seen.push(capture(request));
        return HttpResponse.json(priceSeries());
      }),
    );

    await expect(
      fetchListingPrices(
        `/companies/${APPLE_ID}`,
        AAPL_LISTING_ID,
        '5Y',
        'AS_TRADED',
        '2020-12-31',
      ),
    ).resolves.toEqual(priceSeries());
    await fetchListingPrices(
      `/companies/${APPLE_ID}`,
      AAPL_LISTING_ID,
      '1Y',
      'ADJUSTED',
    );

    expect(seen[0]?.url.pathname).toBe(
      `/api/v1/listings/${AAPL_LISTING_ID}/prices`,
    );
    expect(Object.fromEntries(seen[0]?.url.searchParams ?? [])).toEqual({
      range: '5Y',
      basis: 'AS_TRADED',
      asOf: '2020-12-31',
    });
    expect(seen[1]?.url.searchParams.has('asOf')).toBe(false);
  });

  it('lets a failure reach the caller, so the section can degrade', async () => {
    server.use(
      http.get(`${API}/listings/:listingId/prices`, () =>
        HttpResponse.json({ status: 500 }, { status: 500 }),
      ),
    );
    await expect(
      fetchListingPrices(
        `/companies/${APPLE_ID}`,
        AAPL_LISTING_ID,
        '1Y',
        'ADJUSTED',
      ),
    ).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchUniverseChanges', () => {
  it('sends the page size, and the kind when given', async () => {
    const seen: Seen[] = [];
    server.use(
      http.get(`${API}/universe-changes`, ({ request }) => {
        seen.push(capture(request));
        return HttpResponse.json(universeChangePage());
      }),
    );
    await expect(fetchUniverseChanges()).resolves.toEqual(universeChangePage());
    await fetchUniverseChanges('NOT_ADMITTED', 1);
    expect(seen[0]?.url.searchParams.get('kind')).toBeNull();
    expect(seen[0]?.url.searchParams.get('size')).toBe('100');
    expect(seen[1]?.url.searchParams.get('kind')).toBe('NOT_ADMITTED');
    expect(seen[1]?.url.searchParams.get('page')).toBe('1');
  });
});
