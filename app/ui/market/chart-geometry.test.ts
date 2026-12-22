import { describe, expect, it } from 'vitest';
import {
  CHART,
  drawdownAt,
  indexOnOrAfter,
  scale,
  ticks,
} from '@/app/ui/market/chart-geometry';

const points = [
  { date: '2020-01-02', close: '100.000000' },
  { date: '2020-06-01', close: '150.000000' },
  { date: '2021-07-01', close: '120.000000' },
];

describe('chart geometry', () => {
  it('spreads points over the plot and pads the y range around closes and the high', () => {
    const s = scale(points, 160);
    expect(s.x(0)).toBe(CHART.left);
    expect(s.x(2)).toBe(CHART.width - CHART.right);
    expect(s.min).toBeCloseTo(97);
    expect(s.max).toBeCloseTo(163);
    expect(s.y(s.max)).toBeCloseTo(CHART.top);
    expect(s.y(s.min)).toBeCloseTo(CHART.height - CHART.bottom);
  });

  it('centres a single point and survives a flat series', () => {
    const s = scale([{ date: '2020-01-02', close: '10' }]);
    expect(s.x(0)).toBe(
      CHART.left + (CHART.width - CHART.left - CHART.right) / 2,
    );
    expect(s.max).toBeGreaterThan(s.min);
  });

  it('places four ticks inside the range', () => {
    expect(ticks({ min: 0, max: 100 })).toEqual([20, 40, 60, 80]);
  });

  it('finds the first point on or after a date', () => {
    expect(indexOnOrAfter(points, '2020-03-01')).toBe(1);
    expect(indexOnOrAfter(points, '2022-01-01')).toBe(-1);
  });

  it('measures drawdown from the high of the 364 days up to the point', () => {
    expect(drawdownAt(points, 1)).toBe(0);
    // 2020-06-01 is more than 364 days before 2021-07-01, so the high is the point itself.
    expect(drawdownAt(points, 2)).toBe(0);
    expect(
      drawdownAt(
        [...points.slice(0, 2), { date: '2020-09-01', close: '120' }],
        2,
      ),
    ).toBeCloseTo(-0.2);
    expect(drawdownAt(points, 9)).toBe(0);
  });
});
