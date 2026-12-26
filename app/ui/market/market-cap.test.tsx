import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MarketCap from '@/app/ui/market/market-cap';

const cap = { amount: '3058800000000.00', currency: 'USD' };

describe('MarketCap', () => {
  it('shows the compact value with the share-count date as its description', () => {
    render(
      <MarketCap marketCap={cap} partial={false} sharesAsOf="2024-10-18" />,
    );
    expect(
      screen.getByRole('button', { name: 'US$3.1 T' }),
    ).toHaveAccessibleDescription(
      'Market cap = close × shares outstanding, with shares as of 18 Oct 2024.',
    );
    expect(screen.queryByText(/partial/)).toBeNull();
  });

  it('says a partial value leaves out a class, by its letter', () => {
    render(
      <MarketCap
        marketCap={cap}
        partial
        missingClasses={['us-gaap:CommonClassBMember']}
      />,
    );
    expect(
      screen.getByText('partial: class not counted (Class B)'),
    ).toBeVisible();
    expect(screen.getByRole('button')).toHaveAccessibleDescription(
      'Market cap = close × shares outstanding, with the latest filed share count.',
    );
  });

  it('says when unlisted classes count at the listed price, naming them', () => {
    render(
      <MarketCap
        marketCap={cap}
        partial={false}
        assumedClasses={[
          'us-gaap:CommonClassBMember',
          'brc:NonvotingCommonStockMember',
        ]}
      />,
    );
    expect(
      screen.getByText(
        'includes unlisted classes at the listed price (Class B, nonvoting common stock)',
      ),
    ).toBeVisible();
    expect(screen.queryByText(/partial/)).toBeNull();
  });

  it('marks a list value that counts unlisted classes at the listed price', () => {
    render(<MarketCap marketCap={cap} partial={false} assumed />);
    expect(
      screen.getByText('includes unlisted classes at the listed price'),
    ).toBeVisible();
  });

  it('shows a dash, never zero, without a value', () => {
    render(<MarketCap marketCap={null} partial={false} />);
    expect(
      screen.getByRole('button', { name: '—' }),
    ).toHaveAccessibleDescription(
      'Not available: no share count filed yet for this date.',
    );
  });
});
