import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AAPL_LISTING_ID,
  APPLE_ID,
  companyDetail,
  factTable,
  marketMeasures,
  metricPage,
  priceSeries,
} from '@/mocks/fixtures';
import { ApiError } from '@/app/lib/definitions';

const {
  fetchCompany,
  fetchCompanyFacts,
  fetchCompanyMarketMeasures,
  fetchListingPrices,
  fetchMetrics,
} = vi.hoisted(() => ({
  fetchCompany: vi.fn(),
  fetchCompanyFacts: vi.fn(),
  fetchCompanyMarketMeasures: vi.fn(),
  fetchListingPrices: vi.fn(),
  fetchMetrics: vi.fn(),
}));
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }));
vi.mock('@/app/lib/data', () => ({
  fetchCompany,
  fetchCompanyFacts,
  fetchCompanyMarketMeasures,
  fetchListingPrices,
  fetchMetrics,
}));

import { generateMetadata } from '@/app/(protected)/companies/[companyId]/page';
import Company, {
  parseAsOf,
  parseBasis,
  parseRange,
} from '@/app/ui/companies/company';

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
    fetchCompanyMarketMeasures.mockReset().mockResolvedValue(marketMeasures());
    fetchListingPrices.mockReset().mockResolvedValue(priceSeries());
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

  it('shows the price section for the primary listing, 1Y adjusted by default', async () => {
    await show();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Price' }),
    ).toBeVisible();
    expect(fetchCompanyMarketMeasures).toHaveBeenCalledWith(
      APPLE_ID,
      undefined,
    );
    expect(fetchListingPrices).toHaveBeenCalledWith(
      `/companies/${APPLE_ID}`,
      AAPL_LISTING_ID,
      '1Y',
      'ADJUSTED',
      undefined,
    );
    expect(
      screen.getByText('A fall in price says nothing about value on its own'),
    ).toBeVisible();
    expect(
      screen.getByRole('img', { name: /AAPL daily closes/ }),
    ).toBeVisible();
  });

  it('drives the section and chart from asOf, range and basis, with the trading-date note', async () => {
    fetchCompanyMarketMeasures.mockResolvedValue(
      marketMeasures({
        asOf: '2020-03-23',
        note: 'Prices by trading date; may include later provider corrections',
      }),
    );
    await show({
      asOf: '2020-03-23',
      range: '5Y',
      basis: 'AS_TRADED',
      showAll: '1',
    });
    expect(fetchCompanyMarketMeasures).toHaveBeenCalledWith(
      APPLE_ID,
      '2020-03-23',
    );
    expect(fetchListingPrices).toHaveBeenCalledWith(
      `/companies/${APPLE_ID}`,
      AAPL_LISTING_ID,
      '5Y',
      'AS_TRADED',
      '2020-03-23',
    );
    expect(
      screen.getByText(
        'Prices by trading date; may include later provider corrections',
      ),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'MAX' })).toHaveAttribute(
      'href',
      `/companies/${APPLE_ID}?asOf=2020-03-23&showAll=1&basis=AS_TRADED&range=MAX`,
    );
  });

  it('keeps the page when market data cannot be read', async () => {
    fetchCompanyMarketMeasures.mockRejectedValue(new ApiError(500));
    fetchListingPrices.mockRejectedValue(new ApiError(500));
    await show();
    expect(screen.getByText('Market data unavailable.')).toBeVisible();
    expect(screen.getByText('Market data unavailable')).toBeVisible();
    expect(
      screen.getByRole('table', { name: 'Annual facts' }),
    ).toBeInTheDocument();
  });

  it('lets other failures reach the error boundary', async () => {
    fetchCompanyMarketMeasures.mockRejectedValue(new Error('boom'));
    await expect(show()).rejects.toThrow('boom');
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

describe('parseRange and parseBasis', () => {
  it('default to 1Y and ADJUSTED and accept only known values', () => {
    expect(parseRange(undefined)).toBe('1Y');
    expect(parseRange('10Y')).toBe('10Y');
    expect(parseRange(['MAX', '1Y'])).toBe('MAX');
    expect(parseRange('2Y')).toBe('1Y');
    expect(parseBasis(undefined)).toBe('ADJUSTED');
    expect(parseBasis('AS_TRADED')).toBe('AS_TRADED');
    expect(parseBasis('raw')).toBe('ADJUSTED');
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
