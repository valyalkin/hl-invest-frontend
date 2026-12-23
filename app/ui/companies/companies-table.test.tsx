import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CompaniesTable from '@/app/ui/companies/companies-table';
import {
  APPLE_ID,
  company,
  enterpriseValue,
  marketSnapshot,
} from '@/mocks/fixtures';

/** The table row whose header cell is the company's name. */
const row = (name: string) => {
  const found = screen
    .getAllByRole('row')
    .find((candidate) => within(candidate).queryByRole('rowheader', { name }));
  if (!found) {
    throw new Error(`No row for ${name}`);
  }
  return found;
};

describe('CompaniesTable', () => {
  it('shows the primary ticker with its exchange, the badges as text, and the float', () => {
    render(<CompaniesTable companies={[company()]} />);
    const apple = row('Apple Inc.');
    expect(apple).toHaveTextContent('AAPL Nasdaq');
    expect(apple).toHaveTextContent('Electronic Computers');
    expect(apple).toHaveTextContent('General');
    expect(apple).not.toHaveTextContent('Cyclical');
    expect(apple).toHaveTextContent('US$2.6 T');
    expect(apple).toHaveTextContent('as of 29 Mar 2024');
    expect(apple).toHaveTextContent('17');
    expect(apple).toHaveTextContent('Active');
  });

  it('links each name to the company page', () => {
    render(<CompaniesTable companies={[company()]} />);
    expect(screen.getByRole('link', { name: 'Apple Inc.' })).toHaveAttribute(
      'href',
      `/companies/${APPLE_ID}`,
    );
  });

  it('marks cyclical, bank, size unknown, kept-below-threshold and missing years', () => {
    render(
      <CompaniesTable
        companies={[
          company({
            id: 'a',
            name: 'Meta Platforms, Inc.',
            cyclical: true,
            sizeBuffer: true,
            publicFloat: { amount: '1500000000.00', currency: 'USD' },
            yearsAvailable: null,
          }),
          company({
            id: 'b',
            name: 'JPMorgan Chase & Co.',
            scorecardModel: 'BANK',
            listings: [{ exchange: 'XNYS', ticker: 'JPM' }],
          }),
          company({
            id: 'c',
            name: 'Berkshire Hathaway Inc.',
            sizeUnknown: true,
            publicFloat: null,
            publicFloatAsOf: null,
            publicFloatSource: null,
          }),
        ]}
      />,
    );
    const meta = row('Meta Platforms, Inc.');
    expect(within(meta).getByText('Cyclical')).toBeInTheDocument();
    expect(meta).toHaveTextContent('US$1.5 B');
    expect(meta).toHaveTextContent('Below size threshold (kept)');
    expect(meta).toHaveTextContent('—');
    expect(row('JPMorgan Chase & Co.')).toHaveTextContent('JPM NYSE');
    expect(row('JPMorgan Chase & Co.')).toHaveTextContent('Bank');
    expect(row('Berkshire Hathaway Inc.')).toHaveTextContent('Size unknown');
  });

  it('gives an inactive company its reason and date', () => {
    render(
      <CompaniesTable
        companies={[
          company({
            status: 'INACTIVE',
            inactiveReason: 'NOT_LISTED',
            inactiveSince: '2026-12-08',
          }),
        ]}
      />,
    );
    expect(row('Apple Inc.')).toHaveTextContent(
      'InactiveNo longer listed since 8 Dec 2026',
    );
  });

  it('has a header for every column', () => {
    render(<CompaniesTable companies={[company()]} />);
    for (const name of [
      'Company',
      'Ticker',
      'Sector',
      'Scorecard',
      'Public float',
      'Years',
      'Close',
      'Drawdown',
      'Market cap',
      'Enterprise value',
      'Typical daily traded value',
      'Status',
    ]) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
    }
  });
});

describe('CompaniesTable market columns (003 US1)', () => {
  it('shows close with date, drawdown, market cap, EV and traded value, and the drawdown note once', () => {
    render(
      <CompaniesTable companies={[company({ market: marketSnapshot() })]} />,
    );
    const apple = within(row('Apple Inc.'));
    expect(apple.getByText('US$210.54')).toBeVisible();
    expect(apple.getByText('21 Dec 2026')).toBeVisible();
    expect(apple.getByRole('button', { name: '\u221232.1%' })).toBeVisible();
    expect(apple.getAllByRole('button', { name: 'US$3.1 T' })).toHaveLength(2);
    expect(apple.getByText('US$11.2 B')).toBeVisible();
    expect(
      screen.getByText(
        'Drawdown: A fall in price says nothing about value on its own.',
      ),
    ).toBeVisible();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('in CAD shows each converted amount under its US dollar one (003 US4)', () => {
    render(
      <CompaniesTable
        companies={[
          company({
            market: marketSnapshot({
              closeConverted: {
                amount: '288.93',
                currency: 'CAD' as const,
                rate: '1.372339',
                rateDate: '2026-12-18',
                source: 'ECB' as const,
              },
              marketCapConverted: {
                amount: '4289000000000.00',
                currency: 'CAD' as const,
                rate: '1.372339',
                rateDate: '2026-12-18',
                source: 'ECB' as const,
              },
              adtvConverted: {
                reason: 'NO_RATE_WITHIN_THRESHOLD',
                latestRateDate: '2026-12-10',
                currency: 'CAD',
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
            }),
          }),
        ]}
      />,
    );
    const apple = within(row('Apple Inc.'));
    expect(apple.getByRole('button', { name: 'CAD 288.93' })).toBeVisible();
    expect(apple.getAllByRole('button', { name: 'CAD 4.3 T' })).toHaveLength(2);
    expect(apple.getByText('CAD n/a: no rate within 5 days')).toBeVisible();
    expect(apple.getByText('US$210.54')).toBeVisible();
  });

  it('marks stale prices, partial caps, n/m EV, and companies without market data', () => {
    render(
      <CompaniesTable
        companies={[
          company({
            name: 'Bank Corp',
            id: 'b',
            market: marketSnapshot({
              stale: true,
              marketCapPartial: true,
              enterpriseValue: enterpriseValue({
                status: 'NOT_MEANINGFUL',
                value: null,
                reason: 'BANK',
              }),
              adtv: null,
            }),
          }),
          company({ name: 'No Prices Inc.', id: 'n' }),
        ]}
      />,
    );
    const bank = within(row('Bank Corp'));
    expect(bank.getByText('Stale')).toBeVisible();
    expect(bank.getByText('partial: unlisted class not counted')).toBeVisible();
    expect(bank.getByRole('button', { name: 'n/m (bank)' })).toBeVisible();
    expect(bank.getByText('—')).toBeVisible();
    expect(
      within(row('No Prices Inc.')).getByText('No market data'),
    ).toBeVisible();
  });

  it('shows a banner, not empty columns, when no company on the page has market data', () => {
    render(<CompaniesTable companies={[company()]} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Market data unavailable: prices are not loaded yet.',
    );
  });
});
