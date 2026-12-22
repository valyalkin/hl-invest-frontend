import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Drawdown, { DRAWDOWN_NOTE } from '@/app/ui/market/drawdown';

const props = {
  drawdown: '-0.321456',
  close: { amount: '210.540000', currency: 'USD' },
  high52w: { amount: '310.270000', currency: 'USD' },
  high52wDate: '2026-02-10',
};

describe('Drawdown', () => {
  it('shows the percentage with a real minus sign and the formula on hover and focus', () => {
    render(<Drawdown {...props} />);
    const value = screen.getByRole('button', { name: '−32.1%' });
    expect(value).toHaveAccessibleDescription(
      'Drawdown = close ÷ 52-week high − 1 = US$210.54 ÷ US$310.27 − 1. High on 10 Feb 2026.',
    );
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.className).toMatch(/group-hover:block/);
    expect(tooltip.className).toMatch(/group-focus-within:block/);
  });

  it('adds the fixed note only when asked', () => {
    const { rerender } = render(<Drawdown {...props} />);
    expect(screen.queryByText(DRAWDOWN_NOTE)).toBeNull();
    rerender(<Drawdown {...props} withNote />);
    expect(
      screen.getByText('A fall in price says nothing about value on its own'),
    ).toBeVisible();
  });
});
