import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { METRICS, metricPage } from '@/mocks/fixtures';

const { fetchMetrics } = vi.hoisted(() => ({ fetchMetrics: vi.fn() }));
vi.mock('@/app/lib/data', () => ({ fetchMetrics }));

import { metadata } from '@/app/(protected)/metrics/page';
import MetricsGuide from '@/app/ui/metrics/metrics-guide';

describe('MetricsGuide', () => {
  it('groups facts in docs order, each group sorted', async () => {
    fetchMetrics.mockResolvedValue(metricPage([...METRICS].reverse()));
    render(await MetricsGuide());
    expect(fetchMetrics).toHaveBeenCalledWith('/metrics');
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual(['Income statement', 'Balance sheet', 'Shares', 'Bank-specific']);
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      'Revenue',
      'Net income',
      'Goodwill',
      'Diluted shares',
      'Net interest income',
    ]);
  });

  it('is titled and never indexed', () => {
    expect(metadata.title).toBe('Metrics guide');
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
