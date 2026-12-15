import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MetricEntry from '@/app/ui/metrics/metric-entry';
import { metric } from '@/mocks/fixtures';

describe('MetricEntry', () => {
  it('is addressable by its key and explains the fact', () => {
    render(
      <MetricEntry
        metric={metric({
          explanation: 'Everything the company sold in the year.',
          feeds: 'Margins and growth.',
        })}
      />,
    );
    const entry = screen.getByRole('article', { name: 'Revenue' });
    expect(entry).toHaveAttribute('id', 'revenue');
    expect(entry).toHaveTextContent('Everything the company sold in the year.');
    expect(within(entry).getByRole('term')).toHaveTextContent('What it feeds');
    expect(within(entry).getByRole('definition')).toHaveTextContent(
      'Margins and growth.',
    );
  });

  it('shows the scorecard types it applies to and the optional note', () => {
    render(
      <MetricEntry
        metric={metric({ scorecards: ['GENERAL', 'REIT'], optional: true })}
      />,
    );
    const entry = screen.getByRole('article', { name: 'Revenue' });
    expect(within(entry).getByText('General')).toBeInTheDocument();
    expect(within(entry).getByText('REIT')).toBeInTheDocument();
    expect(within(entry).queryByText('Bank')).toBeNull();
    expect(entry).toHaveTextContent(/Optional/);
  });

  it('a required fact has no optional note', () => {
    render(<MetricEntry metric={metric()} />);
    expect(screen.queryByText(/Optional/)).toBeNull();
  });
});
