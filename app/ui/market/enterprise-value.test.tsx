import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EnterpriseValue from '@/app/ui/market/enterprise-value';
import { enterpriseValue } from '@/mocks/fixtures';

describe('EnterpriseValue', () => {
  it('shows the value with debt, cash, fiscal years and the exclusions note', () => {
    render(<EnterpriseValue ev={enterpriseValue()} />);
    expect(
      screen.getByRole('button', { name: 'US$3.1 T' }),
    ).toHaveAccessibleDescription(
      'Enterprise value = market cap + total debt − cash. Total debt US$96.7 B (FY2024), cash US$29.9 B (FY2024). Excludes operating leases, preferred equity and minority interests.',
    );
  });

  it('says no debt (reviewed) when debt counts as zero for a reviewed debt-free company', () => {
    render(
      <EnterpriseValue
        ev={enterpriseValue({
          totalDebt: { amount: '0.00', currency: 'USD' },
          debtReviewedNone: true,
        })}
      />,
    );
    expect(screen.getByText('no debt (reviewed)')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'US$3.1 T' }),
    ).toHaveAccessibleDescription(
      'Enterprise value = market cap + total debt − cash. Total debt none (the company was reviewed as carrying no debt) (FY2024), cash US$29.9 B (FY2024). Excludes operating leases, preferred equity and minority interests.',
    );
  });

  it('is n/m for banks and insurers', () => {
    const { rerender } = render(
      <EnterpriseValue
        ev={enterpriseValue({
          status: 'NOT_MEANINGFUL',
          value: null,
          reason: 'BANK',
        })}
      />,
    );
    expect(screen.getByRole('button', { name: 'n/m (bank)' })).toBeVisible();
    rerender(
      <EnterpriseValue
        ev={enterpriseValue({
          status: 'NOT_MEANINGFUL',
          value: null,
          reason: 'INSURANCE',
        })}
      />,
    );
    expect(screen.getByRole('button', { name: 'n/m (insurer)' })).toBeVisible();
  });

  it('is a dash with the reason when an input is missing', () => {
    render(
      <EnterpriseValue
        ev={enterpriseValue({
          status: 'UNAVAILABLE',
          value: null,
          reason: 'NO_CASH',
        })}
      />,
    );
    expect(
      screen.getByRole('button', { name: '—' }),
    ).toHaveAccessibleDescription('Unavailable: cash not reported.');
    expect(screen.getByText('cash not reported')).toBeVisible();
  });
});
