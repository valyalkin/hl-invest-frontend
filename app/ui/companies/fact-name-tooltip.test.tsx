import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FactNameTooltip from '@/app/ui/companies/fact-name-tooltip';
import { metric } from '@/mocks/fixtures';

describe('FactNameTooltip', () => {
  it('links to the guide entry and describes the link with the meaning', () => {
    render(<FactNameTooltip metric={metric()} />);
    const link = screen.getByRole('link', { name: 'Revenue' });
    expect(link).toHaveAttribute('href', '/metrics#revenue');
    expect(link).toHaveAccessibleDescription(metric().shortMeaning);
  });

  it('the meaning is a tooltip shown on hover and on focus', () => {
    render(<FactNameTooltip metric={metric()} />);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent(metric().shortMeaning);
    expect(tooltip.className).toMatch(/group-hover:block/);
    expect(tooltip.className).toMatch(/group-focus-within:block/);
  });
});
