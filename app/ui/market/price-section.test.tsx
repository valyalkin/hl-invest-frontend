import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PriceSection from '@/app/ui/market/price-section';
import {
  companyDetail,
  enterpriseValue,
  marketMeasures,
  priceSeries,
} from '@/mocks/fixtures';

const base = {
  company: companyDetail(),
  query: {},
  range: '1Y' as const,
  basis: 'ADJUSTED' as const,
};

function term(name: string) {
  const dt = screen.getByText(name, { selector: 'dt' });
  return within(dt.parentElement as HTMLElement);
}

describe('PriceSection', () => {
  it('shows close, high, drawdown with its note, market cap, EV, traded value and the chart', () => {
    render(
      <PriceSection
        {...base}
        measures={marketMeasures()}
        series={priceSeries()}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Price' }),
    ).toBeVisible();
    expect(term('Close').getByText('US$210.54')).toBeVisible();
    expect(term('Close').getByText('21 Dec 2026')).toBeVisible();
    expect(term('52-week high').getByText('10 Feb 2026')).toBeVisible();
    expect(
      term('Drawdown').getByRole('button', { name: '−32.1%' }),
    ).toBeVisible();
    expect(
      screen.getByText('A fall in price says nothing about value on its own'),
    ).toBeVisible();
    expect(
      term('Market cap').getByRole('button', { name: 'US$3.1 T' }),
    ).toBeVisible();
    expect(
      term('Enterprise value').getByRole('button', { name: 'US$3.1 T' }),
    ).toBeVisible();
    expect(
      term('Typical daily traded value').getByText('US$11.2 B'),
    ).toBeVisible();
    expect(
      screen.getByRole('img', { name: /AAPL daily closes/ }),
    ).toBeVisible();
    expect(screen.getByText(/Source: EODHD, retrieved/)).toHaveTextContent(
      'market-rules@1.0.0',
    );
    expect(screen.queryByText('Stale')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('in CAD adds the converted close, market cap, EV and traded value; drawdown stays (003 US4)', () => {
    const measures = marketMeasures({
      marketCapConverted: {
        amount: '4289000000000.00',
        currency: 'CAD' as const,
        rate: '1.372339',
        rateDate: '2026-12-18',
        source: 'ECB' as const,
      },
      enterpriseValue: enterpriseValue({
        converted: {
          amount: '4289400000000.00',
          currency: 'CAD' as const,
          rate: '1.372339',
          rateDate: '2026-12-18',
          source: 'ECB' as const,
        },
      }),
    });
    const primary = measures.listings[0];
    if (!primary) {
      throw new Error('fixture has a primary listing');
    }
    measures.listings[0] = {
      ...primary,
      closeConverted: {
        amount: '288.93',
        currency: 'CAD' as const,
        rate: '1.372339',
        rateDate: '2026-12-18',
        source: 'ECB' as const,
      },
      adtvConverted: {
        amount: '15370000000.00',
        currency: 'CAD' as const,
        rate: '1.372339',
        rateDate: '2026-12-18',
        source: 'ECB' as const,
      },
    };
    render(
      <PriceSection {...base} measures={measures} series={priceSeries()} />,
    );

    expect(
      term('Close').getByRole('button', { name: 'CAD 288.93' }),
    ).toBeVisible();
    expect(
      term('Market cap').getByRole('button', { name: 'CAD 4.3 T' }),
    ).toBeVisible();
    expect(
      term('Enterprise value').getByRole('button', { name: 'CAD 4.3 T' }),
    ).toBeVisible();
    expect(
      term('Typical daily traded value').getByRole('button', {
        name: 'CAD 15.4 B',
      }),
    ).toBeVisible();
    expect(term('Drawdown').queryByText(/CAD/)).toBeNull();
  });

  it('says a past view is by trading date, and flags a stale price', () => {
    render(
      <PriceSection
        {...base}
        measures={marketMeasures({
          stale: true,
          note: 'Prices by trading date; may include later provider corrections',
        })}
        series={priceSeries()}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Prices by trading date; may include later provider corrections',
    );
    expect(screen.getByText('Stale')).toBeVisible();
    expect(screen.getByText('last price 21 Dec 2026')).toBeVisible();
  });

  it('names a high since listing in weeks', () => {
    const measures = marketMeasures();
    const listing = measures.listings[0];
    if (!listing) throw new Error('fixture has a listing');
    render(
      <PriceSection
        {...base}
        measures={{
          ...measures,
          listings: [{ ...listing, highWindow: 'SINCE_LISTING' }],
        }}
      />,
    );
    // companyDetail() lists from 2026-12-01; the measure is 2026-12-21.
    expect(
      term('52-week high').getByText('high since listing (2 weeks)'),
    ).toBeVisible();
  });

  it('shows n/m and partial values as stored', () => {
    render(
      <PriceSection
        {...base}
        measures={marketMeasures({
          marketCapPartial: true,
          missingClasses: ['us-gaap:CommonClassBMember'],
          enterpriseValue: enterpriseValue({
            status: 'NOT_MEANINGFUL',
            value: null,
            reason: 'BANK',
          }),
        })}
      />,
    );
    expect(
      screen.getByText('partial: class not counted (Class B)'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'n/m (bank)' })).toBeVisible();
  });

  it('without stored rows says so and the chart shows loading', () => {
    render(
      <PriceSection
        {...base}
        measures={marketMeasures({
          tradeDate: null,
          listings: [],
          marketCap: null,
          enterpriseValue: null,
        })}
      />,
    );
    expect(screen.getByText('No prices yet for this date.')).toBeVisible();
    expect(screen.getByText('Price history loading')).toBeVisible();
  });

  it('when market data cannot be read, says it is unavailable', () => {
    render(<PriceSection {...base} measures={null} chartEmpty="UNAVAILABLE" />);
    expect(screen.getByText('Market data unavailable.')).toBeVisible();
    expect(screen.getByText('Market data unavailable')).toBeVisible();
  });
});
