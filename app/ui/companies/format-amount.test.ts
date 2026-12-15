import { describe, expect, it } from 'vitest';
import {
  formatExact,
  formatFactAmount,
} from '@/app/ui/companies/format-amount';

describe('formatFactAmount', () => {
  it.each([
    ['391035000000', 'USD', '391.0 B'],
    ['15408095000', 'shares', '15.41 B sh'],
    ['6.08', 'USD/shares', '6.08 USD/sh'],
    ['391035000000', 'EUR', '391.0 B EUR'],
    ['2.5', 'EUR/shares', '2.50 EUR/sh'],
    ['-4200000000', 'USD', '−4.2 B'],
    ['-1.5', 'USD/shares', '−1.50 USD/sh'],
    ['512', 'USD', '512'],
  ])('%s %s → %s', (value, unit, expected) => {
    expect(formatFactAmount(value, unit)).toBe(expected);
  });

  it('leaves an unreadable value as it is', () => {
    expect(formatFactAmount('n/a', 'USD')).toBe('n/a');
  });
});

describe('formatExact', () => {
  it('groups thousands and keeps decimals and the unit', () => {
    expect(formatExact('391035000000', 'USD')).toBe('391,035,000,000 USD');
    expect(formatExact('-1234.5', 'USD/shares')).toBe('−1,234.5 USD/shares');
  });
});
