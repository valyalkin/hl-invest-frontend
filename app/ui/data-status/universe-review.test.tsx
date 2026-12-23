import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import UniverseReview, {
  changeKindHref,
  parseChangeKind,
} from '@/app/ui/data-status/universe-review';
import { universeChange, universeChangePage } from '@/mocks/fixtures';

describe('UniverseReview', () => {
  it('groups by kind with rule, measured value vs threshold and since-date', () => {
    render(
      <UniverseReview
        changes={universeChangePage([
          universeChange(),
          universeChange({
            cik: 1000011,
            companyId: '5c4d3e2f-1a0b-4c9d-8e7f-6a5b4c3d2e1f',
            name: 'Kept Small Corp',
            kind: 'KEPT_BELOW_SIZE',
            rule: 'SIZE_MARKET_CAP',
            measuredValue: { amount: '900000000.00', currency: 'USD' },
            threshold: { amount: '1000000000.00', currency: 'USD' },
            belowSince: '2026-06-01',
          }),
        ])}
      />,
    );
    const notAdmitted = screen.getByRole('table', { name: 'Not admitted' });
    const reax = within(notAdmitted).getByRole('row', {
      name: /The Real Brokerage/,
    });
    expect(reax).toHaveTextContent('Typical daily traded value');
    expect(reax).toHaveTextContent('US$8.4 M vs US$10.0 M');
    // Never admitted: plain text, it is not in the Companies list.
    expect(within(reax).queryByRole('link')).toBeNull();
    const kept = screen.getByRole('table', {
      name: 'Kept below size threshold',
    });
    expect(
      within(kept).getByRole('link', { name: 'Kept Small Corp' }),
    ).toHaveAttribute(
      'href',
      '/companies/5c4d3e2f-1a0b-4c9d-8e7f-6a5b4c3d2e1f',
    );
    expect(kept).toHaveTextContent('1 Jun 2026');
  });

  it('shows the not-advice notice above the list', () => {
    render(<UniverseReview changes={universeChangePage()} />);
    expect(screen.getByRole('note')).toHaveTextContent(
      'Decision support, not financial advice.',
    );
  });

  it('marks the current kind tab and says when there is no run yet', () => {
    render(
      <UniverseReview
        changes={universeChangePage([], null)}
        kind="NOT_ADMITTED"
      />,
    );
    expect(screen.getByRole('link', { name: 'Not admitted' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByText('No universe run yet.')).toBeInTheDocument();
  });

  it('says when the run changed nothing', () => {
    render(<UniverseReview changes={universeChangePage([])} />);
    expect(
      screen.getByText('The latest universe run changed nothing.'),
    ).toBeInTheDocument();
  });
});

describe('parseChangeKind and changeKindHref', () => {
  it('accepts known kinds only', () => {
    expect(parseChangeKind('DROPPED')).toBe('DROPPED');
    expect(parseChangeKind(['ADMITTED', 'DROPPED'])).toBe('ADMITTED');
    expect(parseChangeKind('GONE')).toBeUndefined();
    expect(parseChangeKind(undefined)).toBeUndefined();
  });

  it('links to the section with or without a kind', () => {
    expect(changeKindHref('DROPPED')).toBe(
      '/data-status?changeKind=DROPPED#universe-review',
    );
    expect(changeKindHref()).toBe('/data-status#universe-review');
  });
});
