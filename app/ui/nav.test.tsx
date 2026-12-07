import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn(() => '/home'),
}));
vi.mock('next/navigation', () => ({ usePathname }));

import Nav from '@/app/ui/nav';

describe('Nav', () => {
  it('shows the app name, both sections and Sign out', () => {
    render(<Nav />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(
      within(nav).getByRole('link', { name: 'HL Invest' }),
    ).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/home',
    );
    expect(
      within(nav).getByRole('link', { name: 'Data status' }),
    ).toHaveAttribute('href', '/data-status');
    expect(within(nav).getByRole('link', { name: 'Sign out' })).toHaveAttribute(
      'href',
      '/auth/logout',
    );
  });

  it.each([
    ['/home', 'Home', 'Data status'],
    ['/data-status', 'Data status', 'Home'],
  ])('on %s marks %s as the current page', (path, current, other) => {
    usePathname.mockReturnValue(path);
    render(<Nav />);
    expect(screen.getByRole('link', { name: current })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: other })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
