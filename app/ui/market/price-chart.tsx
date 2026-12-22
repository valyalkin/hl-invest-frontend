import type { Route } from 'next';
import Link from 'next/link';
import clsx from 'clsx';
import {
  PRICE_BASES,
  PRICE_RANGES,
  type PriceBasis,
  type PriceRange,
  type PriceSeries,
} from '@/app/lib/definitions';
import { formatDate, formatPrice } from '@/app/lib/format';
import {
  CHART,
  indexOnOrAfter,
  scale,
  ticks,
} from '@/app/ui/market/chart-geometry';
import PriceChartHover from '@/app/ui/market/price-chart-hover';

/** Why there is no chart (web-routes.md `<PriceChart>` empty states). */
export type ChartEmpty = 'LOADING' | 'NOT_COVERED' | 'UNAVAILABLE';

const EMPTY: Record<ChartEmpty, string> = {
  LOADING: 'Price history loading',
  NOT_COVERED: 'Not covered by the price provider',
  UNAVAILABLE: 'Market data unavailable',
};

const BASIS_LABELS: Record<PriceBasis, string> = {
  ADJUSTED: 'Adjusted',
  AS_TRADED: 'As traded',
};

/** The company page URL with one search param changed and the others kept. */
export function withParam(
  companyId: string,
  query: Readonly<Record<string, string | undefined>>,
  key: string,
  value: string,
): Route {
  const params = new URLSearchParams();
  for (const [name, current] of Object.entries(query)) {
    if (current !== undefined && current !== '' && name !== key) {
      params.set(name, current);
    }
  }
  params.set(key, value);
  return `/companies/${encodeURIComponent(companyId)}?${params.toString()}` as Route;
}

function Controls({
  companyId,
  query,
  range,
  basis,
}: {
  companyId: string;
  query: Readonly<Record<string, string | undefined>>;
  range: PriceRange;
  basis: PriceBasis;
}) {
  const link = (active: boolean) =>
    clsx(
      'rounded-md px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-brand',
      active ? 'bg-brand text-surface' : 'text-ink-2 hover:bg-brand-tint',
    );
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <nav aria-label="Chart range" className="flex gap-1">
        {PRICE_RANGES.map((value) => (
          <Link
            key={value}
            href={withParam(companyId, query, 'range', value)}
            aria-current={value === range ? 'true' : undefined}
            className={link(value === range)}
          >
            {value}
          </Link>
        ))}
      </nav>
      <nav aria-label="Price basis" className="flex gap-1">
        {PRICE_BASES.map((value) => (
          <Link
            key={value}
            href={withParam(companyId, query, 'basis', value)}
            aria-current={value === basis ? 'true' : undefined}
            className={link(value === basis)}
          >
            {BASIS_LABELS[value]}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/**
 * The daily close chart (R-218): an inline SVG drawn on the server, a dashed line at the 52-week
 * high, a marker at each split, y ticks in the listing currency, and a hidden summary table for
 * screen readers. A client island adds the read-out under the pointer and the arrow keys.
 */
export default function PriceChart({
  companyId,
  query,
  range,
  basis,
  series,
  empty,
}: {
  companyId: string;
  query: Readonly<Record<string, string | undefined>>;
  range: PriceRange;
  basis: PriceBasis;
  series?: PriceSeries;
  empty?: ChartEmpty;
}) {
  const controls = (
    <Controls companyId={companyId} query={query} range={range} basis={basis} />
  );
  const points = series?.points ?? [];
  if (!series || points.length === 0) {
    return (
      <figure className="flex flex-col gap-3">
        {controls}
        <p className="rounded-md border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          {EMPTY[empty ?? 'LOADING']}
        </p>
      </figure>
    );
  }
  const high = series.high52w ? Number(series.high52w) : undefined;
  const s = scale(points, high);
  const line = points
    .map(
      (point, i) =>
        `${s.x(i).toFixed(1)},${s.y(Number(point.close)).toFixed(1)}`,
    )
    .join(' ');
  const closes = points.map((point) => Number(point.close));
  const lowIndex = closes.indexOf(Math.min(...closes));
  const highIndex = closes.indexOf(Math.max(...closes));
  const first = points[0];
  const last = points.at(-1);
  const splits = series.splits
    .map((split) => ({
      split,
      index: indexOnOrAfter(points, split.effectiveDate),
    }))
    .filter(({ index }) => index > 0);
  const title = `${series.security.ticker} daily closes, ${range}, ${BASIS_LABELS[basis].toLowerCase()}`;

  return (
    <figure className="flex flex-col gap-3">
      {controls}
      <div className="relative">
        <svg
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          aria-label={title}
          className="h-auto w-full"
        >
          {ticks(s).map((value) => (
            <g key={value}>
              <line
                x1={CHART.left}
                x2={CHART.width - CHART.right}
                y1={s.y(value)}
                y2={s.y(value)}
                className="stroke-line-soft"
              />
              <text
                x={CHART.left - 6}
                y={s.y(value) + 4}
                textAnchor="end"
                className="fill-muted text-[11px]"
              >
                {formatPrice(String(value))}
              </text>
            </g>
          ))}
          {high !== undefined && (
            <line
              data-testid="high-52w"
              x1={CHART.left}
              x2={CHART.width - CHART.right}
              y1={s.y(high)}
              y2={s.y(high)}
              strokeDasharray="6 4"
              className="stroke-warn"
            />
          )}
          {splits.map(({ split, index }) => (
            <g key={split.effectiveDate} data-testid="split-marker">
              <line
                x1={s.x(index)}
                x2={s.x(index)}
                y1={CHART.top}
                y2={CHART.height - CHART.bottom}
                strokeDasharray="2 3"
                className="stroke-muted"
              />
              <text
                x={s.x(index) + 4}
                y={CHART.top + 12}
                className="fill-ink-2 text-[11px]"
              >
                {split.ratio} split
              </text>
            </g>
          ))}
          <polyline
            data-testid="close-line"
            points={line}
            fill="none"
            strokeWidth={1.5}
            className="stroke-brand"
          />
        </svg>
        <PriceChartHover points={points} currency={series.currency} />
      </div>
      {basis === 'AS_TRADED' && (
        <figcaption className="text-xs text-muted">
          As traded: prices step at each split. Choose Adjusted for one
          continuous share basis.
        </figcaption>
      )}
      <table className="sr-only">
        <caption>Price summary for {title}</caption>
        <tbody>
          {first && (
            <tr>
              <th scope="row">First</th>
              <td>
                {formatDate(first.date)}: {formatPrice(first.close)}{' '}
                {series.currency}
              </td>
            </tr>
          )}
          {last && (
            <tr>
              <th scope="row">Last</th>
              <td>
                {formatDate(last.date)}: {formatPrice(last.close)}{' '}
                {series.currency}
              </td>
            </tr>
          )}
          <tr>
            <th scope="row">High</th>
            <td>
              {formatDate(points[highIndex]?.date ?? '')}:{' '}
              {formatPrice(points[highIndex]?.close ?? '')} {series.currency}
            </td>
          </tr>
          <tr>
            <th scope="row">Low</th>
            <td>
              {formatDate(points[lowIndex]?.date ?? '')}:{' '}
              {formatPrice(points[lowIndex]?.close ?? '')} {series.currency}
            </td>
          </tr>
          <tr>
            <th scope="row">Splits</th>
            <td>
              {series.splits.length
                ? series.splits
                    .map(
                      (split) =>
                        `${split.ratio} on ${formatDate(split.effectiveDate)}`,
                    )
                    .join(', ')
                : 'None'}
            </td>
          </tr>
        </tbody>
      </table>
    </figure>
  );
}
