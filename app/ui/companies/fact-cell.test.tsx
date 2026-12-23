import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { FactCell as Cell } from '@/app/lib/definitions';
import FactCell, { splitRatio } from '@/app/ui/companies/fact-cell';
import { factTable, factValue, valueCell } from '@/mocks/fixtures';

const rows = factTable().rows;
const cellOf = (key: string, index = 0): Cell => {
  const cell = rows.find((row) => row.factKey === key)?.cells[index];
  if (!cell) throw new Error(`no ${key} cell`);
  return cell;
};

function show(cell: Cell | undefined, primaryConcept: string | null = null) {
  return render(
    <FactCell
      cell={cell}
      factName="Revenue"
      primaryConcept={primaryConcept}
      periodLabel="FY2024"
      asOf="2024-06-30"
    />,
  );
}

describe('FactCell', () => {
  it('shows a compact value with its unit, and the provenance in the disclosure', () => {
    show(cellOf('revenue'));
    expect(
      screen.getByLabelText('Revenue, FY2024: 391.0 B'),
    ).toBeInTheDocument();
    expect(screen.getByText('391,035,000,000 USD')).toBeInTheDocument();
    expect(screen.getByText('SEC EDGAR')).toBeInTheDocument();
    expect(
      screen.getByText(
        'us-gaap:RevenueFromContractWithCustomerExcludingAssessedTax',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/0000320193-24-000123/)).toBeInTheDocument();
    expect(screen.getByText(/filed 1 Nov 2024/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'filing' })).toHaveAttribute(
      'href',
      'https://www.sec.gov/Archives/edgar/data/320193/000032019324000123/',
    );
    expect(screen.queryByLabelText(/Restated|Fallback|stock split/)).toBeNull();
  });

  it('marks a fallback line with F and says what it stands in for', () => {
    show(
      valueCell(
        {},
        { fallback: true, concept: 'us-gaap:IncomeLossBeforeTaxes' },
      ),
    );
    expect(
      screen.getByLabelText('Fallback line: us-gaap:IncomeLossBeforeTaxes'),
    ).toHaveTextContent('F');
    expect(screen.getByText('fallback for Revenue')).toBeInTheDocument();
  });

  it('marks a restatement with R and lists the earlier value', () => {
    show(cellOf('net_income'));
    expect(
      screen.getByLabelText('Restated in a later filing'),
    ).toHaveTextContent('R');
    const earlier = screen.getByRole('region', { name: 'Earlier values' });
    expect(within(earlier).getByText('96,995,000,000 USD')).toBeInTheDocument();
    expect(within(earlier).getByText(/As first reported/)).toBeInTheDocument();
    expect(screen.getByText('Replaced by: Restated')).toBeInTheDocument();
  });

  it('marks a split-adjusted share count with S and its ratio, not R', () => {
    show(cellOf('diluted_shares'));
    expect(
      screen.getByLabelText(
        'Adjusted for a stock split (×4) in a later filing',
      ),
    ).toHaveTextContent('S');
    expect(screen.queryByLabelText('Restated in a later filing')).toBeNull();
    expect(screen.getByText('15.40 B sh')).toBeInTheDocument();
    expect(
      screen.getByText('Replaced by: Adjusted for a stock split (×4)'),
    ).toBeInTheDocument();
  });

  it('shows a share count on the as-of basis with S+, and the as-filed value and splits', () => {
    render(
      <FactCell
        cell={valueCell(
          {},
          {
            value: '2494000000',
            unit: 'shares',
            currency: null,
            concept: 'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
            adjustedValue: '24940000000',
            splitsApplied: [{ effectiveDate: '2024-06-10', ratio: '10:1' }],
          },
        )}
        factName="Diluted shares"
        primaryConcept={null}
        periodLabel="FY2024"
        asOf="2026-12-23"
      />,
    );
    const marker = screen.getByLabelText(
      'Adjusted to 23 Dec 2026 basis: 10:1 on 10 Jun 2024',
    );
    expect(marker).toHaveTextContent('S+');
    expect(screen.getByText(/24,940,000,000 shares/)).toBeInTheDocument();
    expect(screen.getByText('As filed')).toBeInTheDocument();
    expect(screen.getByText('2,494,000,000 shares')).toBeInTheDocument();
    expect(screen.getByText('10:1 on 10 Jun 2024')).toBeInTheDocument();
  });

  it('shows no S+ when no split applies, and names a class basis', () => {
    render(
      <FactCell
        cell={valueCell(
          {},
          {
            value: '1552558',
            unit: 'shares',
            currency: null,
            adjustedValue: null,
            splitsApplied: [],
            shareClassBasis: 'Class A equivalents',
          },
        )}
        factName="Diluted shares"
        primaryConcept={null}
        periodLabel="FY2009"
        asOf="2026-12-23"
      />,
    );
    expect(screen.queryByText('S+')).toBeNull();
    expect(screen.queryByText('As filed')).toBeNull();
    expect(screen.getByText('in Class A equivalents')).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        /^Diluted shares, FY2009: .* in Class A equivalents$/,
      ),
    ).toBeInTheDocument();
  });

  it('says when a value is derived, or filled from a secondary line', () => {
    show(
      valueCell(
        {},
        {
          concept: 'derived:long_term_debt',
          derivedFrom: ['us-gaap:LongTermDebt', 'us-gaap:LongTermDebtCurrent'],
        },
      ),
      'us-gaap:LongTermDebtNoncurrent',
    );
    expect(
      screen.getByText(
        'derived from us-gaap:LongTermDebt + us-gaap:LongTermDebtCurrent',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/secondary line/)).toBeNull();

    show(
      valueCell({}, { concept: 'us-gaap:Revenues' }),
      'us-gaap:SalesRevenueNet',
    );
    expect(
      screen.getByText(
        'filled from a secondary line (most years use us-gaap:SalesRevenueNet)',
      ),
    ).toBeInTheDocument();
  });

  it.each([
    ['NOT_REPORTED', null, 'Not reported'],
    ['NO_MAPPED_LINE', null, 'No mapped line'],
    ['FAILED_CHECK', 'NON_NEGATIVE', 'Failed check: NON_NEGATIVE'],
  ] as const)(
    'shows a %s gap as a label, never 0',
    (reason, checkName, label) => {
      const { container } = show({
        periodIndex: 0,
        status: 'GAP',
        current: null,
        restated: false,
        splitAdjusted: false,
        history: [],
        gap: { reason, checkName, rawValue: null, rawUnit: null, filing: null },
      });
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/\b0\b/);
    },
  );

  it('shows the raw value and filing of a failed check', () => {
    show(cellOf('goodwill'));
    expect(
      screen.getByText(/Reported -5 USD in 10-K 0000320193-24-000123/),
    ).toBeInTheDocument();
  });

  it('says a value was not yet known on the as-of date', () => {
    show({
      periodIndex: 0,
      status: 'UNKNOWN_AS_OF',
      current: null,
      restated: false,
      splitAdjusted: false,
      history: [],
      gap: null,
    });
    expect(screen.getByText('Not known on 30 Jun 2024')).toBeInTheDocument();
  });

  it('keeps the disclosure keyboard reachable', async () => {
    const user = userEvent.setup();
    show(valueCell({}, factValue()));
    await user.tab();
    expect(screen.getByLabelText('Revenue, FY2024: 391.0 B')).toHaveFocus();
  });
});

describe('splitRatio', () => {
  it.each([
    ['15400000000', '3850000000', '×4'],
    ['100', '1000', '×1/10'],
    ['7', '1', '×7'],
    ['1', '0', null],
  ])('%s over %s → %s', (current, earlier, expected) => {
    expect(splitRatio(current, earlier)).toBe(expected);
  });
});
