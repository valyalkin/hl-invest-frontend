import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import JobPanel from '@/app/ui/data-status/job-panel';
import { localText } from '@/app/ui/local-time';
import { failedRun, job, run, runningRun, timedOutRun } from '@/mocks/fixtures';

const panel = () => screen.getByRole('region', { name: 'Heartbeat' });

/** The definition next to a term, paired by position like the panels render them. */
function definitionOf(term: string): string | null | undefined {
  const terms = screen.getAllByRole('term').map((t) => t.textContent);
  const values = screen.getAllByRole('definition').map((v) => v.textContent);
  return values[terms.indexOf(term)];
}

describe('JobPanel display rules', () => {
  it('never run: "No runs yet", no badge', () => {
    render(
      <JobPanel job={job({ latestRun: null, lastSuccessfulRun: null })} />,
    );
    expect(panel()).toHaveTextContent('No runs yet');
    expect(screen.queryByText(/Succeeded|Failed|Running|Stale/)).toBeNull();
  });

  it('never run and stale: "No runs yet" plus Stale with the reason', () => {
    render(
      <JobPanel
        job={job({ latestRun: null, lastSuccessfulRun: null, stale: true })}
      />,
    );
    expect(panel()).toHaveTextContent('No runs yet');
    expect(screen.getByText('Stale')).toBeInTheDocument();
    expect(
      screen.getByText('No successful run in the last 48 hours'),
    ).toBeInTheDocument();
  });

  it('running: Running since its start, no finish or duration', () => {
    render(<JobPanel job={job({ latestRun: runningRun })} />);
    expect(screen.getByText('Running')).toBeInTheDocument();
    expect(screen.getByText('Running since')).toBeInTheDocument();
    expect(screen.queryByText('Finished')).toBeNull();
    expect(screen.queryByText('Duration')).toBeNull();
  });

  it('succeeded: finish, duration and zero counts, times in the local zone', () => {
    render(<JobPanel job={job()} />);
    expect(screen.getByText('Succeeded')).toBeInTheDocument();
    const times = screen.getAllByText(localText(run().finishedAt ?? ''));
    expect(times.map((time) => time.getAttribute('dateTime'))).toEqual([
      '2026-12-08T06:00:02Z',
      '2026-12-08T06:00:03Z',
    ]);
    expect(screen.getByText('812 ms')).toBeInTheDocument();
    for (const label of ['Fetched', 'Rejected', 'Written']) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(
      screen.getAllByRole('definition').map((dd) => dd.textContent),
    ).toEqual(expect.arrayContaining(['0', '0', '0']));
    expect(screen.getAllByText('0')).toHaveLength(3);
    expect(screen.queryByText(/Last successful run/)).toBeNull();
  });

  it('failed: Failed with its reason and the last successful run', () => {
    render(<JobPanel job={job({ latestRun: failedRun })} />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(
      screen.getByText('Heartbeat failed: database unavailable'),
    ).toBeInTheDocument();
    expect(panel()).toHaveTextContent('Last successful run:');
  });

  it('timed out: Timed out, the reason, no finish', () => {
    render(<JobPanel job={job({ latestRun: timedOutRun })} />);
    expect(screen.getAllByText('Timed out')).toHaveLength(2);
    expect(screen.queryByText('Finished')).toBeNull();
  });

  it('stale success: Succeeded and Stale', () => {
    render(<JobPanel job={job({ stale: true })} />);
    expect(screen.getByText('Succeeded')).toBeInTheDocument();
    expect(screen.getByText('Stale')).toBeInTheDocument();
  });

  it('shows the rules version when the run has one', () => {
    render(
      <JobPanel
        job={job({ latestRun: run({ ruleSetVersion: 'fact-rules@1.0.1' }) })}
      />,
    );
    expect(screen.getByText('Rules')).toBeInTheDocument();
    expect(screen.getByText('fact-rules@1.0.1')).toBeInTheDocument();
  });

  it('shows no rules version for a job without rules', () => {
    render(<JobPanel job={job()} />);
    expect(screen.queryByText('Rules')).toBeNull();
  });

  it('a price run that stopped at the budget says so and shows its calls', () => {
    render(
      <JobPanel
        job={job({
          latestRun: run({
            outcomeDetail: 'BUDGET_REACHED',
            providerCalls: 9700,
          }),
        })}
      />,
    );
    expect(panel()).toHaveTextContent(
      'Stopped at the daily call budget: continues next run',
    );
    expect(definitionOf('Provider calls')).toBe('9,700');
  });

  it('a price run without a key says market data is unavailable', () => {
    render(
      <JobPanel
        job={job({
          latestRun: run({
            outcomeDetail: 'NO_PROVIDER_KEY',
            providerCalls: 0,
          }),
        })}
      />,
    );
    expect(panel()).toHaveTextContent(
      'No price provider key: market data unavailable',
    );
  });

  it('a job without provider calls shows no calls and no outcome', () => {
    render(<JobPanel job={job()} />);
    expect(screen.queryByText('Provider calls')).toBeNull();
    expect(screen.queryByText(/call budget/)).toBeNull();
  });
});
