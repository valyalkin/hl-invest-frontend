import type { Route } from 'next';
import Link from 'next/link';
import type { MetricDefinition } from '@/app/lib/definitions';

/**
 * A fact name linking to its Metrics guide entry, with its one-line meaning as a tooltip on hover
 * and on keyboard focus (002 FR-023). Pure CSS: works without JavaScript, and the meaning is the
 * link's accessible description either way.
 */
export default function FactNameTooltip({
  metric,
}: {
  metric: MetricDefinition;
}) {
  const tooltipId = `meaning-${metric.key}`;
  return (
    <span className="group relative inline-block">
      <Link
        href={`/metrics#${metric.key}` as Route}
        aria-describedby={tooltipId}
        className="text-ink underline decoration-line decoration-dotted underline-offset-4 hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
      >
        {metric.name}
      </Link>
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute top-full left-0 z-30 mt-1 hidden w-64 rounded-md bg-ink px-3 py-2 text-xs font-normal whitespace-normal text-surface shadow-lg group-focus-within:block group-hover:block"
      >
        {metric.shortMeaning}
      </span>
    </span>
  );
}
