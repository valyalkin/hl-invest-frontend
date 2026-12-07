import { fetchJobRuns, fetchJobStatuses } from '@/app/lib/data';
import JobPanel from '@/app/ui/data-status/job-panel';
import RunsTable from '@/app/ui/data-status/runs-table';

/** Every job's state and its recent runs, fetched in parallel (US3). Renders inside <Suspense>. */
export default async function Jobs() {
  const { items: jobs } = await fetchJobStatuses();
  const runs = await Promise.all(jobs.map((job) => fetchJobRuns(job.id)));

  if (jobs.length === 0) {
    return <p className="text-ink-2">No jobs are registered.</p>;
  }
  return (
    <div className="flex flex-col gap-10">
      {jobs.map((job, i) => (
        <div key={job.id} className="flex flex-col gap-4">
          <JobPanel job={job} />
          <RunsTable runs={runs[i]?.items ?? []} jobName={job.displayName} />
        </div>
      ))}
    </div>
  );
}
