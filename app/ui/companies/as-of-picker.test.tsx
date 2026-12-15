import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AsOfPicker from '@/app/ui/companies/as-of-picker';

const ID = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';

describe('AsOfPicker', () => {
  it('is a GET form writing asOf to the company page, defaulting to today', () => {
    render(<AsOfPicker companyId={ID} today="2026-12-11" />);
    const input = screen.getByLabelText('As known on');
    expect(input).toHaveAttribute('name', 'asOf');
    expect(input).toHaveValue('2026-12-11');
    expect(input).toHaveAttribute('max', '2026-12-11');
    expect(
      screen.getByRole('form', { name: 'Choose an as-of date' }),
    ).toHaveAttribute('action', `/companies/${ID}`);
    expect(screen.queryByRole('link', { name: 'Today' })).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the chosen date with a note, and Today resets it', () => {
    render(<AsOfPicker companyId={ID} asOf="2024-06-30" today="2026-12-11" />);
    expect(screen.getByLabelText('As known on')).toHaveValue('2024-06-30');
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute(
      'href',
      `/companies/${ID}`,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing what was known on 30 Jun 2024',
    );
  });
});
