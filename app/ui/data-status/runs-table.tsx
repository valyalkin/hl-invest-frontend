import type { JobRun } from '@/app/lib/definitions';
import { formatDuration, runBadge } from '@/app/lib/format';
import RunStatusBadge from '@/app/ui/data-status/run-status-badge';
import LocalTime from '@/app/ui/local-time';

const cell = 'px-3 py-2 text-left align-top';

/** A job's recent runs, newest first, as the API returns them. */
export default function RunsTable({
  runs,
  jobName,
}: {
  runs: readonly JobRun[];
  jobName: string;
}) {
  if (runs.length === 0) {
    return <p className="text-ink-2">No runs yet</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-sm">
        <caption className="px-3 pt-3 text-left font-display text-lg font-bold text-ink">
          Recent runs
          <span className="sr-only"> of {jobName}</span>
        </caption>
        <thead className="text-xs tracking-wide text-muted uppercase">
          <tr>
            <th scope="col" className={cell}>
              Started
            </th>
            <th scope="col" className={cell}>
              Finished
            </th>
            <th scope="col" className={cell}>
              Duration
            </th>
            <th scope="col" className={cell}>
              Status
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Fetched
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Rejected
            </th>
            <th scope="col" className={`${cell} text-right`}>
              Written
            </th>
            <th scope="col" className={cell}>
              Reason
            </th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {runs.map((run) => (
            <tr key={run.id} className="border-t border-line-soft">
              <td className={cell}>
                <LocalTime iso={run.startedAt} />
              </td>
              <td className={cell}>
                {run.finishedAt ? <LocalTime iso={run.finishedAt} /> : '—'}
              </td>
              <td className={cell}>
                {run.durationMs === null ? '—' : formatDuration(run.durationMs)}
              </td>
              <td className={`${cell} font-sans`}>
                <RunStatusBadge status={runBadge(run.status)} />
              </td>
              <td className={`${cell} text-right`}>{run.counts.fetched}</td>
              <td className={`${cell} text-right`}>{run.counts.rejected}</td>
              <td className={`${cell} text-right`}>{run.counts.written}</td>
              <td className={`${cell} font-sans`}>{run.failureReason ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
