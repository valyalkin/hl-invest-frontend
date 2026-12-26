import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ListingsPanel, { primaryHistory } from '@/app/ui/market/listings-panel';
import { alphabetListings, companyDetail } from '@/mocks/fixtures';

describe('ListingsPanel', () => {
  it('lists every class with ticker, exchange, close, traded value and the primary reason', () => {
    render(<ListingsPanel listings={alphabetListings()} />);
    const table = screen.getByRole('table', { name: 'Share classes' });
    const googl = within(table).getByRole('row', { name: /Class A/ });
    expect(googl).toHaveTextContent('GOOGL Nasdaq');
    expect(googl).toHaveTextContent('US$172.50');
    expect(googl).toHaveTextContent('US$3.1 B');
    expect(googl).toHaveTextContent('Primary');
    expect(googl).toHaveTextContent(
      'most traded over the last 63 trading days',
    );
    const goog = within(table).getByRole('row', { name: /Class C/ });
    expect(goog).toHaveTextContent('GOOG Nasdaq');
    expect(goog).toHaveTextContent('History loading');
    expect(goog).not.toHaveTextContent('Primary');
  });

  it('shows each primary switch once, by exchange and ticker', () => {
    render(<ListingsPanel listings={alphabetListings()} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent(
      '14 Dec 2026: GOOG Nasdaq → GOOGL Nasdaq (US$2.8 B vs US$3.1 B a day)',
    );
  });

  it('is not shown for a company with a single live class', () => {
    const { container } = render(
      <ListingsPanel listings={companyDetail().listingDetails} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('orders the history oldest first', () => {
    const [a, b] = alphabetListings();
    const earlier = {
      ...a!.primaryHistory![0]!,
      changedOn: '2025-01-06',
      previousSecurity: { exchange: 'XNAS' as const, ticker: 'GOOGL' },
      newSecurity: { exchange: 'XNAS' as const, ticker: 'GOOG' },
    };
    const history = primaryHistory([
      a!,
      { ...b!, primaryHistory: [...b!.primaryHistory!, earlier] },
    ]);
    expect(history.map((change) => change.changedOn)).toEqual([
      '2025-01-06',
      '2026-12-14',
    ]);
  });
});
