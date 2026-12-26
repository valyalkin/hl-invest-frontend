import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PriceCoverage, {
  parsePriceIssue,
  priceIssueHref,
} from '@/app/ui/data-status/price-coverage';
import {
  coverageListing,
  coverageListingPage,
  coverageSummary,
  HALTED_ID,
} from '@/mocks/fixtures';

/** The definition next to a term, paired by position like the panels render them. */
function definitionOf(term: string): string | null | undefined {
  const terms = screen.getAllByRole('term').map((t) => t.textContent);
  const values = screen.getAllByRole('definition').map((v) => v.textContent);
  return values[terms.indexOf(term)];
}

describe('PriceCoverage', () => {
  it('shows the counts, the latest trading day and the ECB rate date', () => {
    render(
      <PriceCoverage
        summary={coverageSummary()}
        issue="STALE"
        listings={coverageListingPage()}
      />,
    );
    expect(definitionOf('Listings')).toContain('1,612');
    expect(definitionOf('History loading')).toContain('14');
    expect(definitionOf('Latest trading day:')).toContain('18 Dec 2026');
    expect(definitionOf('Latest ECB rate:')).toContain('18 Dec 2026');
    expect(screen.queryByText('Stale', { selector: 'span' })).toBeNull();
  });

  it('marks stale ECB rates', () => {
    render(
      <PriceCoverage
        summary={coverageSummary({
          fx: { latestRateDate: '2026-12-10', stale: true },
        })}
        issue="STALE"
        listings={coverageListingPage()}
      />,
    );
    expect(definitionOf('Latest ECB rate:')).toBe('10 Dec 2026Stale');
  });

  it('lists the listings of the selected issue, linked to their company', () => {
    render(
      <PriceCoverage
        summary={coverageSummary()}
        issue="STALE"
        listings={coverageListingPage()}
      />,
    );
    const table = screen.getByRole('table', { name: 'Listings: Stale' });
    const link = within(table).getByRole('link', {
      name: 'Halted Industries Inc.',
    });
    expect(link).toHaveAttribute('href', `/companies/${HALTED_ID}`);
    expect(within(table).getByText('HALT')).toBeInTheDocument();
    expect(within(table).getByText('4 Dec 2026')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Stale', current: 'page' }),
    ).toHaveAttribute('href', '/data-status?priceIssue=STALE#price-coverage');
    expect(screen.getByRole('link', { name: 'Failed bars' })).toHaveAttribute(
      'href',
      '/data-status?priceIssue=FAILED_BARS#price-coverage',
    );
  });

  it('shows a dash for a listing without bars and says when a tab is empty', () => {
    const { rerender } = render(
      <PriceCoverage
        summary={coverageSummary()}
        issue="HISTORY_LOADING"
        listings={coverageListingPage([
          coverageListing({
            historyStatus: 'LOADING',
            years: null,
            firstBarDate: null,
            lastValidBarDate: null,
          }),
        ])}
      />,
    );
    const row = screen.getAllByRole('row')[1] as HTMLElement;
    expect(within(row).getAllByText('—')).toHaveLength(2);

    rerender(
      <PriceCoverage
        summary={coverageSummary()}
        issue="SPLIT_MISMATCH"
        listings={coverageListingPage([])}
      />,
    );
    expect(
      screen.getByText('Every split matches the share facts.'),
    ).toBeInTheDocument();
  });

  it('before any price load it says so and still dates the ECB rate', () => {
    render(
      <PriceCoverage
        summary={coverageSummary({
          prices: {
            listings: 0,
            withPrices: 0,
            tenYearsOrSinceListing: 0,
            stale: 0,
            withGaps: 0,
            failedBars: 0,
            corrections30d: 0,
            splitMismatches: 0,
            historyLoading: 0,
            latestTradingDay: null,
          },
        })}
        issue="STALE"
        listings={coverageListingPage([])}
      />,
    );
    expect(
      screen.getByText(/No price data yet\. It appears after the first/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByText('Latest ECB rate:')).toBeInTheDocument();
  });

  it('pages with priceIssue and pricePage in the URL', () => {
    render(
      <PriceCoverage
        summary={coverageSummary()}
        issue="GAPS"
        listings={{
          ...coverageListingPage(),
          page: { number: 0, size: 50, totalElements: 120, totalPages: 3 },
        }}
      />,
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/data-status?priceIssue=GAPS&pricePage=1#price-coverage',
    );
    expect(screen.queryByRole('link', { name: 'Previous' })).toBeNull();
  });
});

describe('price issue URLs', () => {
  it('falls back to Stale for a missing or unknown issue', () => {
    expect(parsePriceIssue(undefined)).toBe('STALE');
    expect(parsePriceIssue('BROKEN')).toBe('STALE');
    expect(parsePriceIssue(['GAPS', 'STALE'])).toBe('GAPS');
  });

  it('leaves out page 0', () => {
    expect(priceIssueHref('CORRECTIONS')).toBe(
      '/data-status?priceIssue=CORRECTIONS#price-coverage',
    );
  });
});
