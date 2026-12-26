import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PriceChart, { withParam } from '@/app/ui/market/price-chart';
import { APPLE_ID, priceSeries } from '@/mocks/fixtures';

const base = {
  companyId: APPLE_ID,
  query: { asOf: '2020-12-31', range: '1Y' },
  range: '1Y' as const,
  basis: 'ADJUSTED' as const,
};

describe('PriceChart', () => {
  it('draws the closes, the dashed 52-week high and a labelled split marker', () => {
    render(<PriceChart {...base} series={priceSeries()} />);
    expect(
      screen.getByRole('img', { name: 'AAPL daily closes, 1Y, adjusted' }),
    ).toBeVisible();
    expect(
      screen.getByTestId('close-line').getAttribute('points')?.split(' '),
    ).toHaveLength(5);
    expect(screen.getByTestId('high-52w')).toHaveAttribute(
      'stroke-dasharray',
      '6 4',
    );
    expect(
      within(screen.getByTestId('split-marker')).getByText('4:1 split'),
    ).toBeVisible();
  });

  it('links each range and basis, keeping the other params', () => {
    render(<PriceChart {...base} series={priceSeries()} />);
    const ranges = screen.getByRole('navigation', { name: 'Chart range' });
    expect(within(ranges).getByRole('link', { name: '5Y' })).toHaveAttribute(
      'href',
      `/companies/${APPLE_ID}?asOf=2020-12-31&range=5Y`,
    );
    expect(within(ranges).getByRole('link', { name: '1Y' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    const basis = screen.getByRole('navigation', { name: 'Price basis' });
    expect(
      within(basis).getByRole('link', { name: 'As traded' }),
    ).toHaveAttribute(
      'href',
      `/companies/${APPLE_ID}?asOf=2020-12-31&range=1Y&basis=AS_TRADED`,
    );
  });

  it('explains the steps only when prices are as traded', () => {
    const { rerender } = render(
      <PriceChart {...base} series={priceSeries()} />,
    );
    expect(screen.queryByText(/prices step at each split/)).toBeNull();
    rerender(
      <PriceChart
        {...base}
        basis="AS_TRADED"
        series={priceSeries({ basis: 'AS_TRADED' })}
      />,
    );
    expect(
      screen.getByText(/As traded: prices step at each split/),
    ).toBeVisible();
  });

  it('has a summary table for screen readers', () => {
    render(<PriceChart {...base} series={priceSeries()} />);
    const table = screen.getByRole('table', {
      name: 'Price summary for AAPL daily closes, 1Y, adjusted',
    });
    expect(within(table).getByRole('row', { name: /First/ })).toHaveTextContent(
      '27 Aug 2020: 125.01 USD',
    );
    expect(within(table).getByRole('row', { name: /High/ })).toHaveTextContent(
      '28 Dec 2020: 136.69 USD',
    );
    expect(within(table).getByRole('row', { name: /Low/ })).toHaveTextContent(
      '28 Aug 2020: 124.81 USD',
    );
    expect(
      within(table).getByRole('row', { name: /Splits/ }),
    ).toHaveTextContent('4:1 on 31 Aug 2020');
  });

  it.each([
    [undefined, 'Price history loading'],
    ['LOADING', 'Price history loading'],
    ['NOT_COVERED', 'Not covered by the price provider'],
    ['UNAVAILABLE', 'Market data unavailable'],
  ] as const)('without points it shows the %s empty state', (empty, text) => {
    render(
      <PriceChart
        {...base}
        series={priceSeries({ points: [] })}
        empty={empty}
      />,
    );
    expect(screen.getByText(text)).toBeVisible();
    expect(screen.queryByRole('img')).toBeNull();
    expect(
      screen.getByRole('navigation', { name: 'Chart range' }),
    ).toBeVisible();
  });

  it('withParam drops empty params and replaces the changed one', () => {
    expect(
      withParam(
        'a b',
        { asOf: '', range: '5Y', basis: 'ADJUSTED' },
        'range',
        'MAX',
      ),
    ).toBe('/companies/a%20b?basis=ADJUSTED&range=MAX');
  });
});
