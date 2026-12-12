import type { JobRun, JobStatus } from '@/app/lib/definitions';
import {
  formatDuration,
  jobDisplayState,
  staleMessage,
} from '@/app/lib/format';
import RunStatusBadge from '@/app/ui/data-status/run-status-badge';
import StaleBadge from '@/app/ui/data-status/stale-badge';
import LocalTime from '@/app/ui/local-time';

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-sm text-ink">{children}</dd>
    </div>
  );
}

function Counts({ run }: { run: JobRun }) {
  return (
    <>
      <Fact label="Fetched">{run.counts.fetched}</Fact>
      <Fact label="Rejected">{run.counts.rejected}</Fact>
      <Fact label="Written">{run.counts.written}</Fact>
    </>
  );
}

/** One job's current state (contracts/web-routes.md "Data status: display rules"). */
export default function JobPanel({ job }: { job: JobStatus }) {
  const state = jobDisplayState(job);
  const run = job.latestRun;
  const headingId = `job-${job.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-line bg-surface p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 id={headingId} className="font-display text-xl font-bold text-ink">
          {job.displayName}
        </h2>
        {state.badge ? <RunStatusBadge status={state.badge} /> : null}
        {state.stale ? <StaleBadge /> : null}
      </div>

      {state.stale ? (
        <p className="mt-2 text-sm text-warn">{staleMessage(job.staleAfter)}</p>
      ) : null}

      {state.noRuns || !run ? (
        <p className="mt-4 text-ink-2">No runs yet</p>
      ) : (
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Fact label={run.status === 'RUNNING' ? 'Running since' : 'Started'}>
            <LocalTime iso={run.startedAt} />
          </Fact>
          {state.showFinish && run.finishedAt ? (
            <Fact label="Finished">
              <LocalTime iso={run.finishedAt} />
            </Fact>
          ) : null}
          {state.showFinish && run.durationMs !== null ? (
            <Fact label="Duration">{formatDuration(run.durationMs)}</Fact>
          ) : null}
          {state.showFinish ? <Counts run={run} /> : null}
          {run.ruleSetVersion ? (
            <Fact label="Rules">{run.ruleSetVersion}</Fact>
          ) : null}
        </dl>
      )}

      {state.failureReason ? (
        <p className="mt-4 rounded-lg bg-error-tint px-4 py-2 text-sm text-error">
          {state.failureReason}
        </p>
      ) : null}

      {state.showLastSuccess && job.lastSuccessfulRun ? (
        <p className="mt-4 text-sm text-ink-2">
          Last successful run:{' '}
          <LocalTime
            iso={
              job.lastSuccessfulRun.finishedAt ??
              job.lastSuccessfulRun.startedAt
            }
          />
        </p>
      ) : null}
    </section>
  );
}
