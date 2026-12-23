import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('@/app/(protected)/settings/actions', () => ({
  updateBaseCurrency: vi.fn(),
}));

import BaseCurrencyForm from '@/app/ui/settings/base-currency-form';

it('is a labelled group of the two currencies with the current one chosen', () => {
  render(<BaseCurrencyForm current="CAD" />);

  const group = screen.getByRole('group', { name: 'Base currency' });
  expect(group).toBeVisible();
  expect(
    screen.getByRole('radio', { name: 'Canadian dollar (CAD)' }),
  ).toBeChecked();
  expect(
    screen.getByRole('radio', { name: 'US dollar (USD)' }),
  ).not.toBeChecked();
  expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  expect(screen.getByText(/stay in the company's own currency/)).toBeVisible();
});
