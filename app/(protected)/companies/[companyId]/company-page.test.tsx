import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  APPLE_ID,
  companyDetail,
  factTable,
  metricPage,
} from '@/mocks/fixtures';

const { fetchCompany, fetchCompanyFacts, fetchMetrics } = vi.hoisted(() => ({
  fetchCompany: vi.fn(),
  fetchCompanyFacts: vi.fn(),
  fetchMetrics: vi.fn(),
}));
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }));
vi.mock('@/app/lib/data', () => ({
  fetchCompany,
  fetchCompanyFacts,
  fetchMetrics,
}));

import { generateMetadata } from '@/app/(protected)/companies/[companyId]/page';
import Company, { parseAsOf } from '@/app/ui/companies/company';

const show = async (query: Record<string, string> = {}) =>
  render(
    await Company({
      params: Promise.resolve({ companyId: APPLE_ID }),
      searchParams: Promise.resolve(query),
    }),
  );

describe('Company page', () => {
  beforeEach(() => {
    fetchCompany.mockReset().mockResolvedValue(companyDetail());
    fetchCompanyFacts.mockReset().mockResolvedValue(factTable());
    fetchMetrics.mockReset().mockResolvedValue(metricPage());
  });

  it('is titled with the company name and never indexed', async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ companyId: APPLE_ID }) }),
    ).resolves.toEqual({
      title: 'Apple Inc.',
      robots: { index: false, follow: false },
    });
  });

  it('shows the header, the notice and the facts table as known today', async () => {
    await show();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Apple Inc.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(
      'Decision support, not financial advice.',
    );
    expect(screen.getByText('27 Sep')).toBeInTheDocument();
    expect(screen.getByText(/SIC 3571/)).toBeInTheDocument();
    expect(screen.getByText('APPLE COMPUTER INC')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'SEC filing list' }),
    ).toHaveAttribute('href', companyDetail().secFilingsUrl);
    expect(
      screen.getByRole('table', { name: 'Annual facts' }),
    ).toBeInTheDocument();
    expect(fetchCompanyFacts).toHaveBeenCalledWith(APPLE_ID, undefined);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('passes a past asOf to the API and says so', async () => {
    await show({ asOf: '2024-06-30' });
    expect(fetchCompanyFacts).toHaveBeenCalledWith(APPLE_ID, '2024-06-30');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing what was known on 30 Jun 2024',
    );
  });

  it('shows the inactive banner', async () => {
    fetchCompany.mockResolvedValue(
      companyDetail({
        status: 'INACTIVE',
        inactiveReason: 'NOT_LISTED',
        inactiveSince: '2026-11-01',
      }),
    );
    await show();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Inactive since 1 Nov 2026: No longer listed; no longer refreshed.',
    );
  });
});

describe('parseAsOf', () => {
  it.each([
    [undefined, undefined],
    ['2024-06-30', '2024-06-30'],
    [['2024-06-30', 'x'], '2024-06-30'],
    ['2026-12-11', undefined],
    ['2030-01-01', undefined],
    ['30/06/2024', undefined],
    ['2024-13-45', undefined],
  ] as const)('%o → %o', (raw, expected) => {
    expect(parseAsOf(raw as string | string[] | undefined, '2026-12-11')).toBe(
      expected,
    );
  });
});
