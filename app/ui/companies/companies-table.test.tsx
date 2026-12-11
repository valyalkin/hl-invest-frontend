import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CompaniesTable from '@/app/ui/companies/companies-table';
import { APPLE_ID, company } from '@/mocks/fixtures';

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
      'Status',
    ]) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
    }
  });
});
