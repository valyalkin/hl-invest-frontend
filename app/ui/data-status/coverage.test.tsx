import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  coverageCompanyPage,
  coverageSummary,
  emptyCoverage,
  metricPage,
} from '@/mocks/fixtures';

const { fetchCoverage, fetchCoverageCompanies, fetchMetrics } = vi.hoisted(
  () => ({
    fetchCoverage: vi.fn(),
    fetchCoverageCompanies: vi.fn(),
    fetchMetrics: vi.fn(),
  }),
);
vi.mock('@/app/lib/data', () => ({
  fetchCoverage,
  fetchCoverageCompanies,
  fetchMetrics,
}));

import Coverage from '@/app/ui/data-status/coverage';

const params = (value: Record<string, string>) => Promise.resolve(value);

describe('Coverage', () => {
  it('reads the tab and page from the URL', async () => {
    fetchCoverage.mockResolvedValue(coverageSummary());
    fetchMetrics.mockResolvedValue(metricPage());
    fetchCoverageCompanies.mockResolvedValue(coverageCompanyPage());
    render(
      await Coverage({ searchParams: params({ issue: 'STALE', page: '2' }) }),
    );
    expect(fetchCoverageCompanies).toHaveBeenCalledWith('STALE', 2);
    expect(fetchMetrics).toHaveBeenCalledWith('/data-status');
    expect(screen.getByRole('link', { name: 'Stale' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('a bad page or issue falls back to the first page of the first tab', async () => {
    fetchCoverage.mockResolvedValue(coverageSummary());
    fetchMetrics.mockResolvedValue(metricPage());
    fetchCoverageCompanies.mockResolvedValue(coverageCompanyPage());
    render(
      await Coverage({ searchParams: params({ issue: 'x', page: '-3' }) }),
    );
    expect(fetchCoverageCompanies).toHaveBeenCalledWith('SHORT_HISTORY', 0);
  });

  it('before the first load shows no tabs', async () => {
    fetchCoverage.mockResolvedValue(emptyCoverage());
    fetchMetrics.mockResolvedValue(metricPage());
    fetchCoverageCompanies.mockResolvedValue(coverageCompanyPage([]));
    render(await Coverage({ searchParams: params({}) }));
    expect(screen.getByText(/No data loaded yet/)).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Coverage issues' }),
    ).toBeNull();
  });
});
