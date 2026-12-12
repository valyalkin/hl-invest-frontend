import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FactsTable, { periodLabel } from '@/app/ui/companies/facts-table';
import { APPLE_ID, METRICS, factTable } from '@/mocks/fixtures';

function show(showAll = false) {
  return render(
    <FactsTable
      companyId={APPLE_ID}
      table={factTable()}
      metrics={METRICS}
      scorecard="GENERAL"
      showAll={showAll}
    />,
  );
}

describe('FactsTable', () => {
  it('orders groups as in the guide and years newest first', () => {
    show();
    const table = screen.getByRole('table', { name: 'Annual facts' });
    const [head, ...bodies] = within(table).getAllByRole('rowgroup');
    if (!head) throw new Error('no header row group');
    const columns = within(head)
      .getAllByRole('columnheader')
      .map((header) => header.textContent);
    expect(columns).toEqual([
      'Fact',
      'FY2024 (Oct 2023 – Sep 2024)',
      'FY2023 (Sep 2022 – Sep 2023)',
    ]);
    const headers = bodies.flatMap((body) => [
      within(body).getByRole('columnheader').textContent,
      ...within(body)
        .getAllByRole('rowheader')
        .map((header) => within(header).getByRole('link').textContent),
    ]);
    expect(headers).toEqual([
      'Income statement',
      'Revenue',
      'Net income',
      'Balance sheet',
      'Goodwill',
      'Shares',
      'Diluted shares',
    ]);
  });

  it('hides not-applicable facts without values behind "Show all facts"', () => {
    show();
    expect(screen.queryByText('Net interest income')).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Show all facts (1 more)' }),
    ).toHaveAttribute('href', `/companies/${APPLE_ID}?showAll=1`);
  });

  it('shows every fact when asked', () => {
    show(true);
    expect(screen.getByText('Net interest income')).toBeInTheDocument();
    expect(screen.getByText('Bank-specific')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Hide facts that do not apply' }),
    ).toHaveAttribute('href', `/companies/${APPLE_ID}`);
  });

  it('every fact row links to its guide entry and carries its meaning (SC-010)', () => {
    show(true);
    const table = screen.getByRole('table', { name: 'Annual facts' });
    const headers = within(table).getAllByRole('rowheader');
    expect(headers).toHaveLength(METRICS.length);
    for (const metric of METRICS) {
      const link = within(table).getByRole('link', { name: metric.name });
      expect(link).toHaveAttribute('href', `/metrics#${metric.key}`);
      expect(link).toHaveAccessibleDescription(metric.shortMeaning);
    }
  });

  it('says so when nothing is loaded', () => {
    render(
      <FactsTable
        companyId={APPLE_ID}
        table={factTable({ periods: [], rows: [] })}
        metrics={METRICS}
        scorecard="GENERAL"
        showAll={false}
        asOf="2010-01-01"
      />,
    );
    expect(
      screen.getByText('No annual facts loaded for this company on this date.'),
    ).toBeInTheDocument();
  });
});

describe('periodLabel', () => {
  it.each([
    [
      {
        fiscalYear: 2024,
        kind: 'ANNUAL',
        periodStart: '2024-01-01',
        periodEnd: '2024-12-31',
      },
      'FY2024',
    ],
    [
      {
        fiscalYear: 2024,
        kind: 'ANNUAL',
        periodStart: '2024-01-04',
        periodEnd: '2025-01-02',
      },
      'FY2024',
    ],
    [
      {
        fiscalYear: 2024,
        kind: 'ANNUAL',
        periodStart: '2024-02-01',
        periodEnd: '2025-01-31',
      },
      'FY2024 (Feb 2024 – Jan 2025)',
    ],
    [
      {
        fiscalYear: 2024,
        kind: 'TRANSITION',
        periodStart: '2024-01-01',
        periodEnd: '2024-06-30',
      },
      'Transition (Jan 2024 – Jun 2024)',
    ],
  ] as const)('%o → %s', (period, expected) => {
    expect(periodLabel(period)).toBe(expected);
  });
});
