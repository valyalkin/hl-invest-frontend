import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RunsTable from '@/app/ui/data-status/runs-table';
import { failedRun, run, runningRun } from '@/mocks/fixtures';

describe('RunsTable', () => {
  it('lists the runs in the order given (newest first) under "Recent runs"', () => {
    render(
      <RunsTable runs={[runningRun, failedRun, run()]} jobName="Heartbeat" />,
    );
    const table = screen.getByRole('table', { name: /Recent runs/ });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Running');
    expect(rows[0]).toHaveTextContent('—');
    expect(rows[1]).toHaveTextContent('Failed');
    expect(rows[1]).toHaveTextContent('Heartbeat failed: database unavailable');
    expect(rows[1]).toHaveTextContent('5 s');
    expect(rows[2]).toHaveTextContent('Succeeded');
    expect(rows[2]).toHaveTextContent('812 ms');
  });

  it('has column headers for every value', () => {
    render(<RunsTable runs={[run()]} jobName="Heartbeat" />);
    for (const name of [
      'Started',
      'Finished',
      'Duration',
      'Status',
      'Fetched',
      'Rejected',
      'Written',
      'Reason',
    ]) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
    }
  });

  it('says "No runs yet" when there are none', () => {
    render(<RunsTable runs={[]} jobName="Heartbeat" />);
    expect(screen.getByText('No runs yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
