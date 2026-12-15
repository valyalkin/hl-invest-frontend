import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { company, companyPage, job, jobStatusPage } from '@/mocks/fixtures';

const { fetchCompanies, fetchJobStatuses } = vi.hoisted(() => ({
  fetchCompanies: vi.fn(),
  fetchJobStatuses: vi.fn(),
}));
vi.mock('@/app/lib/data', () => ({ fetchCompanies, fetchJobStatuses }));

import Page, { metadata } from '@/app/(protected)/companies/page';
import Companies from '@/app/ui/companies/companies';

const universe = (lastSuccess: boolean) =>
  jobStatusPage([
    job({
      name: 'universe-refresh',
      displayName: 'Universe refresh',
      lastSuccessfulRun: lastSuccess ? job().lastSuccessfulRun : null,
    }),
  ]);

const show = async (params: Record<string, string> = {}) =>
  render(await Companies({ searchParams: Promise.resolve(params) }));

describe('Companies page', () => {
  beforeEach(() => {
    fetchCompanies.mockReset();
    fetchJobStatuses.mockReset();
  });

  it('is titled, never indexed, and always shows the notice', () => {
    expect(metadata).toMatchObject({
      title: 'Companies',
      robots: { index: false, follow: false },
    });
    render(<Page searchParams={Promise.resolve({})} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Companies' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(
      'Decision support, not financial advice.',
    );
  });

  it('asks the API for the URL’s query and shows the table without reading the jobs', async () => {
    fetchCompanies.mockResolvedValue(companyPage());
    await show({ q: 'apple', scorecardModel: 'GENERAL', page: 'x' });
    expect(fetchCompanies).toHaveBeenCalledWith(
      expect.objectContaining({ q: 'apple', scorecardModel: 'GENERAL' }),
    );
    expect(
      screen.getByRole('link', { name: 'Apple Inc.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 company')).toBeInTheDocument();
    expect(fetchJobStatuses).not.toHaveBeenCalled();
  });

  it('says nothing is loaded yet when the universe job has never succeeded', async () => {
    fetchCompanies.mockResolvedValue(companyPage([]));
    fetchJobStatuses.mockResolvedValue(universe(false));
    await show();
    expect(screen.getByText(/No companies loaded yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Data status' })).toHaveAttribute(
      'href',
      '/data-status',
    );
  });

  it('says nothing matches when the job has run, or the list was filtered', async () => {
    fetchCompanies.mockResolvedValue(companyPage([]));
    fetchJobStatuses.mockResolvedValue(universe(true));
    await show();
    expect(screen.getByText('No companies match.')).toBeInTheDocument();

    fetchJobStatuses.mockClear();
    await show({ q: 'zzz' });
    expect(screen.getAllByText('No companies match.')).toHaveLength(2);
    expect(fetchJobStatuses).not.toHaveBeenCalled();
  });

  it('pages with Previous and Next links that keep the query', async () => {
    fetchCompanies.mockResolvedValue(
      companyPage([company()], {
        number: 1,
        totalElements: 120,
        totalPages: 3,
      }),
    );
    await show({ q: 'a', page: '1' });
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/companies?q=a',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/companies?q=a&page=2',
    );
    expect(screen.getByText('120 companies')).toBeInTheDocument();
  });
});
