import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/mocks/server';
import {
  ensureMyProfile,
  fetchCompanies,
  fetchJobRuns,
  fetchJobStatuses,
} from '@/app/lib/data';
import { ApiError, ApiUnavailableError } from '@/app/lib/definitions';
import {
  HEARTBEAT_ID,
  companyPage,
  jobRunPage,
  jobStatusPage,
  profile,
} from '@/mocks/fixtures';

const { getAccessToken, redirect } = vi.hoisted(() => ({
  getAccessToken: vi.fn(async () => 'test-token'),
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  }),
}));
vi.mock('@/app/lib/auth', () => ({ getAccessToken }));
vi.mock('next/navigation', () => ({ redirect }));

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
