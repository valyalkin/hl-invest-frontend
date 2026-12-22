import type { PricePoint } from '@/app/lib/definitions';

/** The chart's SVG coordinate space; the SVG scales to its container through its viewBox. */
export const CHART = {
  width: 800,
  height: 260,
  left: 64,
  right: 12,
  top: 12,
  bottom: 24,
} as const;

export type Scale = {
  min: number;
  max: number;
  x: (index: number) => number;
  y: (value: number) => number;
};

/**
 * Trading-day x positions (no weekend gaps) and a y range padded 5% around the closes and the
 * 52-week high. Display only: values are parsed to numbers for drawing, never for calculation.
 */
export function scale(points: readonly PricePoint[], high?: number): Scale {
  const values = points.map((point) => Number(point.close));
  if (high !== undefined) {
    values.push(high);
  }
  const low = Math.min(...values);
  const top = Math.max(...values);
  const pad = (top - low || Math.abs(top) || 1) * 0.05;
  const min = low - pad;
  const max = top + pad;
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const plotHeight = CHART.height - CHART.top - CHART.bottom;
  const step = points.length > 1 ? plotWidth / (points.length - 1) : 0;
  return {
    min,
    max,
    x: (index) =>
      CHART.left + (points.length > 1 ? index * step : plotWidth / 2),
    y: (value) => CHART.top + ((max - value) / (max - min)) * plotHeight,
  };
}

/** Four evenly spaced y-axis values between the scale's bounds. */
export function ticks(range: Pick<Scale, 'min' | 'max'>, count = 4): number[] {
  const gap = (range.max - range.min) / (count + 1);
  return Array.from({ length: count }, (_, i) => range.min + gap * (i + 1));
}

/** The first point on or after `date`, or -1 when the date is past the series. */
export function indexOnOrAfter(
  points: readonly PricePoint[],
  date: string,
): number {
  return points.findIndex((point) => point.date >= date);
}

const DAY_MS = 86_400_000;

/**
 * The drawdown of point `index` from the highest close in the 364 days up to it (the worker's
 * window, research R-209), within the points on the chart. Display only.
 */
export function drawdownAt(
  points: readonly PricePoint[],
  index: number,
): number {
  const point = points[index];
  if (!point) {
    return 0;
  }
  const end = Date.parse(point.date);
  let high = Number(point.close);
  for (let i = index - 1; i >= 0; i--) {
    const earlier = points[i];
    if (!earlier || end - Date.parse(earlier.date) > 364 * DAY_MS) {
      break;
    }
    high = Math.max(high, Number(earlier.close));
  }
  return Number(point.close) / high - 1;
}
