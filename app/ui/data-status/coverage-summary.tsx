import type { Route } from 'next';
import Link from 'next/link';
import type { CoverageSummary, MetricDefinition } from '@/app/lib/definitions';

const cell = 'px-3 py-2 text-left align-top';
const number = 'px-3 py-2 text-right font-mono tabular-nums';

/** How many most-missing facts the summary lists (web-routes.md). */
export const TOP_MISSING = 10;

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-2xl font-semibold text-ink">
        {value.toLocaleString('en-US')}
      </dd>
    </div>
  );
}

/**
 * The Coverage counts and the most-missing facts (002 FR-021). Before the first fundamentals load
 * the counts are zeros that mean "unknown", so they are not shown at all.
 */
export default function CoverageSummaryPanel({
  summary,
  metrics,
}: {
  summary: CoverageSummary;
  metrics: readonly MetricDefinition[];
}) {
  if (!summary.loaded) {
    return (
      <p className="rounded-xl border border-line bg-surface p-6 text-ink-2">
        No data loaded yet. Coverage appears after the first fundamentals
        refresh.
      </p>
    );
  }
  const names = new Map(metrics.map((metric) => [metric.key, metric.name]));
  const missing = summary.gapsByFact.slice(0, TOP_MISSING);

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-6 sm:grid-cols-4">
        <Count label="Active companies" value={summary.activeCompanies} />
        <Count
          label="With 10+ years of core facts"
          value={summary.companiesWithTenYears}
        />
        <Count label="Stale" value={summary.staleCompanies} />
        <Count label="Size unknown" value={summary.sizeUnknownCompanies} />
      </dl>

      {missing.length === 0 ? (
        <p className="text-ink-2">No gaps in any applicable fact.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <caption className="px-3 pt-3 text-left font-display text-base font-bold text-ink">
              Most missing facts
            </caption>
            <thead className="text-xs tracking-wide text-muted uppercase">
              <tr>
                <th scope="col" className={cell}>
                  Fact
                </th>
                <th scope="col" className={number}>
                  Not reported
                </th>
                <th scope="col" className={number}>
                  No mapped line
                </th>
                <th scope="col" className={number}>
                  Failed check
                </th>
                <th scope="col" className={number}>
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {missing.map((fact) => (
                <tr key={fact.factKey}>
                  <th scope="row" className={`${cell} font-medium`}>
                    <Link
                      href={`/metrics#${fact.factKey}` as Route}
                      className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      {names.get(fact.factKey) ?? fact.factKey}
                    </Link>
                  </th>
                  <td className={number}>{fact.notReported}</td>
                  <td className={number}>{fact.noMappedLine}</td>
                  <td className={number}>{fact.failedCheck}</td>
                  <td className={number}>
                    {fact.notReported + fact.noMappedLine + fact.failedCheck}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
