import type { MetricDefinition } from '@/app/lib/definitions';
import { scorecardLabel } from '@/app/lib/format';
import { SCORECARD_ORDER } from '@/app/ui/metrics/groups';

const UNITS: Record<MetricDefinition['unitKind'], string> = {
  MONEY: 'Money, in the currency the company reports',
  SHARES: 'Number of shares',
  PER_SHARE: 'Money per share',
  PRICE: 'Price per share, in the listing currency',
  RATIO: 'Ratio, shown as a percentage',
};

/** One fact in the Metrics guide (002 FR-022). Its `id` is the fact key, the target of `/metrics#<key>`. */
export default function MetricEntry({ metric }: { metric: MetricDefinition }) {
  const headingId = `${metric.key}-name`;
  return (
    <article
      id={metric.key}
      aria-labelledby={headingId}
      className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 target:ring-2 target:ring-brand"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={headingId} className="font-display text-lg font-bold text-ink">
          {metric.name}
        </h3>
        {SCORECARD_ORDER.filter((card) => metric.scorecards.includes(card)).map(
          (card) => (
            <span
              key={card}
              className="inline-flex items-center rounded-full bg-brand-tint px-2 py-0.5 text-xs font-semibold text-brand-strong ring-1 ring-brand/30"
            >
              {scorecardLabel(card)}
            </span>
          ),
        )}
      </div>
      <p className="mt-2 font-medium text-ink">{metric.shortMeaning}</p>
      <p className="mt-2 text-ink-2">{metric.explanation}</p>
      <dl className="mt-3 text-sm">
        <dt className="font-semibold text-ink">What it feeds</dt>
        <dd className="text-ink-2">{metric.feeds}</dd>
      </dl>
      <p className="mt-3 text-xs text-muted">
        {UNITS[metric.unitKind]}
        {metric.optional
          ? '. Optional: many companies have none, so a missing value is not a gap.'
          : ''}
      </p>
    </article>
  );
}
