import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RunStatusBadge from '@/app/ui/data-status/run-status-badge';
import StaleBadge from '@/app/ui/data-status/stale-badge';

describe('badges', () => {
  it.each(['Running', 'Succeeded', 'Failed', 'Timed out'] as const)(
    '%s is written out, not only coloured',
    (status) => {
      render(<RunStatusBadge status={status} />);
      expect(screen.getByText(status)).toBeInTheDocument();
    },
  );

  it('only Succeeded uses the healthy colour', () => {
    const { rerender } = render(<RunStatusBadge status="Succeeded" />);
    expect(screen.getByText('Succeeded').className).toContain('brand');
    for (const status of ['Running', 'Failed', 'Timed out'] as const) {
      rerender(<RunStatusBadge status={status} />);
      expect(screen.getByText(status).className).not.toContain('brand');
    }
  });

  it('Stale says so and is never healthy-coloured', () => {
    render(<StaleBadge />);
    const badge = screen.getByText('Stale');
    expect(badge.className).toContain('warn');
    expect(badge.className).not.toContain('brand');
  });
});
