import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import LocalTime, { localText, utcText } from '@/app/ui/local-time';

const ISO = '2026-12-08T06:00:02Z';

describe('LocalTime', () => {
  it('renders UTC, labelled, on the server', () => {
    expect(renderToString(<LocalTime iso={ISO} />)).toContain(
      '2026-12-08 06:00 UTC',
    );
  });

  it('renders the browser zone after hydration and keeps the machine-readable value', () => {
    render(<LocalTime iso={ISO} />);
    const time = screen.getByText(localText(ISO));
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', ISO);
  });

  it('formats in a given zone with its name', () => {
    // The zone label depends on the locale: "EST" in en-US, "GMT-5" in en-GB.
    expect(localText(ISO, 'America/Toronto')).toMatch(/0?1:00.*(EST|GMT-5)/);
    expect(localText(ISO, 'UTC')).toMatch(/0?6:00.*UTC/);
    expect(utcText('2026-01-02T03:04:59Z')).toBe('2026-01-02 03:04 UTC');
  });
});
