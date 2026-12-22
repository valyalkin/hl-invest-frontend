import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CompanyFilters from '@/app/ui/companies/company-filters';

describe('CompanyFilters', () => {
  it('is a GET search form to /companies whose fields are the URL params, without a page field', () => {
    render(<CompanyFilters query={{}} />);
    const form = screen.getByRole('search', { name: 'Companies' });
    expect(form).toHaveAttribute('action', '/companies');
    const controls = [
      ...within(form).getAllByRole('searchbox'),
      ...within(form).getAllByRole('combobox'),
    ];
    expect(controls.map((control) => control.getAttribute('name'))).toEqual([
      'q',
      'exchange',
      'scorecardModel',
      'cyclical',
      'status',
      'sort',
    ]);
  });

  it('shows the defaults when the URL has none', () => {
    render(<CompanyFilters query={{}} />);
    expect(screen.getByLabelText('Search')).toHaveValue('');
    expect(screen.getByLabelText('Exchange')).toHaveValue('');
    expect(screen.getByLabelText('Status')).toHaveValue('ACTIVE');
    expect(screen.getByLabelText('Sort')).toHaveValue('name,asc');
  });

  it('shows the current URL values', () => {
    render(
      <CompanyFilters
        query={{
          q: 'goog',
          exchange: 'XNAS',
          scorecardModel: 'BANK',
          cyclical: false,
          status: 'INACTIVE',
          sort: 'publicFloat,desc',
        }}
      />,
    );
    expect(screen.getByLabelText('Search')).toHaveValue('goog');
    expect(screen.getByLabelText('Exchange')).toHaveValue('XNAS');
    expect(screen.getByLabelText('Scorecard')).toHaveValue('BANK');
    expect(screen.getByLabelText('Cyclical')).toHaveValue('false');
    expect(screen.getByLabelText('Status')).toHaveValue('INACTIVE');
    expect(screen.getByLabelText('Sort')).toHaveValue('publicFloat,desc');
    expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
  });
});

describe('CompanyFilters sorts (003 US1)', () => {
  it('offers drawdown, market cap and EV sorts, and the default is still name', () => {
    render(<CompanyFilters query={{}} />);
    const sort = screen.getByLabelText('Sort');
    expect(sort).toHaveValue('name,asc');
    const options = within(sort)
      .getAllByRole('option')
      .map((option) => option.getAttribute('value'));
    expect(options).toEqual([
      'name,asc',
      'name,desc',
      'publicFloat,desc',
      'publicFloat,asc',
      'drawdown,asc',
      'drawdown,desc',
      'marketCap,desc',
      'marketCap,asc',
      'enterpriseValue,desc',
      'enterpriseValue,asc',
    ]);
    expect(
      within(sort).getByRole('option', {
        name: 'Drawdown (largest fall first)',
      }),
    ).toBeInTheDocument();
  });

  it('keeps a market sort from the URL', () => {
    render(<CompanyFilters query={{ sort: 'drawdown,asc' }} />);
    expect(screen.getByLabelText('Sort')).toHaveValue('drawdown,asc');
  });
});
