'use client';

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { PricePoint } from '@/app/lib/definitions';
import { formatDate, formatPrice, formatRatioPercent } from '@/app/lib/format';
import { CHART, drawdownAt } from '@/app/ui/market/chart-geometry';

/**
 * The chart's read-out: date, close and drawdown from the high under the pointer, or at the point
 * chosen with the arrow keys when the chart has focus (web-routes.md `<PriceChart>`). It sits over
 * the server-rendered SVG; without JavaScript the chart and its summary table still work.
 */
export default function PriceChartHover({
  points,
  currency,
}: {
  points: readonly PricePoint[];
  currency: string;
}) {
  const last = points.length - 1;
  const [index, setIndex] = useState(last);
  const [active, setActive] = useState(false);
  const point = points[index];
  if (!point) {
    return null;
  }
  const readout = `${formatDate(point.date)}: ${formatPrice(point.close)} ${currency}, ${formatRatioPercent(
    drawdownAt(points, index).toFixed(6),
  )} from the 52-week high`;

  function move(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) {
      return;
    }
    const left = (CHART.left / CHART.width) * box.width;
    const right = (CHART.right / CHART.width) * box.width;
    const fraction =
      (event.clientX - box.left - left) / (box.width - left - right);
    setIndex(Math.min(last, Math.max(0, Math.round(fraction * last))));
    setActive(true);
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      PageDown: -20,
      PageUp: 20,
    };
    if (event.key === 'Home' || event.key === 'End') {
      setIndex(event.key === 'Home' ? 0 : last);
    } else if (event.key in steps) {
      setIndex((current) =>
        Math.min(last, Math.max(0, current + (steps[event.key] ?? 0))),
      );
    } else {
      return;
    }
    event.preventDefault();
    setActive(true);
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Price at date"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={index}
      aria-valuetext={readout}
      onPointerMove={move}
      onPointerLeave={() => setActive(false)}
      onKeyDown={key}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="absolute inset-0 rounded-md focus-visible:outline-2 focus-visible:outline-brand"
    >
      {active && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-2 rounded bg-ink px-2 py-1 text-xs text-surface"
        >
          {readout}
        </p>
      )}
    </div>
  );
}
