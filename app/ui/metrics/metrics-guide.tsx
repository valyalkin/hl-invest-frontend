import { fetchMetrics } from '@/app/lib/data';
import { GROUP_ORDER, GROUPS } from '@/app/ui/metrics/groups';
import MetricEntry from '@/app/ui/metrics/metric-entry';
import ScrollToHash from '@/app/ui/metrics/scroll-to-hash';

/** Every fact, grouped as in docs/metrics.md (002 US4). Renders inside <Suspense>. */
export default async function MetricsGuide() {
  const { items } = await fetchMetrics('/metrics');
  return (
    <div className="flex flex-col gap-10">
      {GROUP_ORDER.map((group) => {
        const members = items
          .filter((metric) => metric.statementGroup === group)
          .sort((a, b) => a.sortOrder - b.sortOrder);
        if (members.length === 0) {
          return null;
        }
        const headingId = `group-${group}`;
        return (
          <section
            key={group}
            aria-labelledby={headingId}
            className="flex flex-col gap-4"
          >
            <h2
              id={headingId}
              className="font-display text-xl font-bold text-ink"
            >
              {GROUPS[group]}
            </h2>
            {members.map((metric) => (
              <MetricEntry key={metric.key} metric={metric} />
            ))}
          </section>
        );
      })}
      <ScrollToHash />
    </div>
  );
}
