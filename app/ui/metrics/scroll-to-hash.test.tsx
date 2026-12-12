import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ScrollToHash from '@/app/ui/metrics/scroll-to-hash';

describe('ScrollToHash', () => {
  afterEach(() => {
    window.location.hash = '';
  });

  it('scrolls the entry named by the hash into view', () => {
    window.location.hash = '#operating_income';
    render(<article id="operating_income">Operating income</article>);
    const entry = screen.getByRole('article');
    entry.scrollIntoView = vi.fn();
    render(<ScrollToHash />);
    expect(entry.scrollIntoView).toHaveBeenCalled();
  });

  it('does nothing without a hash', () => {
    render(<article id="revenue">Revenue</article>);
    const entry = screen.getByRole('article');
    entry.scrollIntoView = vi.fn();
    render(<ScrollToHash />);
    expect(entry.scrollIntoView).not.toHaveBeenCalled();
  });
});
