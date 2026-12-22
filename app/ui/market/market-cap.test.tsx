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

  it('says a partial value leaves out the unlisted classes', () => {
    render(<MarketCap marketCap={cap} partial missingClasses={['Class B']} />);
    expect(
      screen.getByText('partial: unlisted class not counted (Class B)'),
    ).toBeVisible();
    expect(screen.getByRole('button')).toHaveAccessibleDescription(
      'Market cap = close × shares outstanding, with the latest filed share count.',
    );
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
