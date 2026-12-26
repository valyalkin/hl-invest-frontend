import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import ConvertedAmount from '@/app/ui/market/converted-amount';

it('shows the converted amount with its rate, date and source', () => {
  render(
    <ConvertedAmount
      converted={{
        amount: '5016187236190.00',
        currency: 'CAD',
        rate: '1.372339',
        rateDate: '2026-12-18',
        source: 'ECB',
      }}
    />,
  );
  const trigger = screen.getByRole('button', { name: /^CAD 5\.0 T/ });
  expect(trigger).toHaveAccessibleDescription(
    '@ 1.372339 on 18 Dec 2026 (ECB)',
  );
});

it('formats a price with its decimals', () => {
  render(
    <ConvertedAmount
      kind="price"
      converted={{
        amount: '413.24',
        currency: 'CAD',
        rate: '1.372339',
        rateDate: '2026-12-18',
        source: 'ECB',
      }}
    />,
  );
  expect(screen.getByRole('button', { name: /^CAD 413\.24/ })).toBeVisible();
});

it('says n/a when no rate is within 5 days', () => {
  render(
    <ConvertedAmount
      converted={{
        reason: 'NO_RATE_WITHIN_THRESHOLD',
        latestRateDate: '2026-12-10',
        currency: 'CAD',
      }}
    />,
  );
  expect(screen.getByText('CAD n/a: no rate within 5 days')).toBeVisible();
});

it('renders nothing without a conversion', () => {
  const { container } = render(<ConvertedAmount converted={undefined} />);
  expect(container).toBeEmptyDOMElement();
});
