import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CoverageSummaryPanel from '@/app/ui/data-status/coverage-summary';
import { coverageSummary, emptyCoverage, METRICS } from '@/mocks/fixtures';

describe('CoverageSummaryPanel', () => {
  it('shows the counts', () => {
    render(
      <CoverageSummaryPanel summary={coverageSummary()} metrics={METRICS} />,
    );
    const counts: [string, string][] = [
      ['Active companies', '1,487'],
      ['With 10+ years of core facts', '1,121'],
      ['Stale', '9'],
      ['Size unknown', '3'],
    ];
    const terms = screen.getAllByRole('term').map((term) => term.textContent);
    const values = screen
      .getAllByRole('definition')
      .map((value) => value.textContent);
    expect(terms.map((term, i) => [term, values[i]])).toEqual(counts);
  });

  it('before the first load says so and shows no zeros', () => {
    render(
      <CoverageSummaryPanel summary={emptyCoverage()} metrics={METRICS} />,
    );
    expect(screen.getByText(/No data loaded yet/)).toBeInTheDocument();
    expect(screen.queryByText('Active companies')).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('lists the most missing facts with guide links and totals', () => {
    render(
      <CoverageSummaryPanel summary={coverageSummary()} metrics={METRICS} />,
    );
    const table = screen.getByRole('table', { name: 'Most missing facts' });
    const link = within(table).getByRole('link', {
      name: 'Net interest income',
    });
    expect(link).toHaveAttribute('href', '/metrics#net_interest_income');
    const row = within(table).getByRole('row', { name: /Net interest income/ });
    expect(row).toHaveTextContent('952');
  });

  it('keeps only the top 10 facts', () => {
    const gapsByFact = Array.from({ length: 12 }, (_, i) => ({
      factKey: `fact_${i}`,
      notReported: 12 - i,
      noMappedLine: 0,
      failedCheck: 0,
    }));
    render(
      <CoverageSummaryPanel
        summary={coverageSummary({ gapsByFact })}
        metrics={[]}
      />,
    );
    const table = screen.getByRole('table', { name: 'Most missing facts' });
    expect(within(table).getAllByRole('link')).toHaveLength(10);
    expect(within(table).queryByText('fact_10')).toBeNull();
  });
});
