import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { getSession } = vi.hoisted(() => ({
  getSession: vi.fn<() => Promise<unknown>>(async () => null),
}));
vi.mock('@/app/lib/auth', () => ({ getSession }));

import LandingSection from '@/app/ui/landing/landing-section';

const params = (value: Record<string, string>) => Promise.resolve(value);

describe('LandingSection', () => {
  it('signed out without a notice', async () => {
    render(await LandingSection({ searchParams: params({}) }));
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('announces a failed sign-in', async () => {
    render(
      await LandingSection({ searchParams: params({ signin: 'failed' }) }),
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sign-in did not complete. You can try again.',
    );
  });

  it('signed in: Open the app', async () => {
    getSession.mockResolvedValueOnce({ user: { sub: 'auth0|x' } });
    render(await LandingSection({ searchParams: params({}) }));
    expect(
      screen.getByRole('link', { name: 'Open the app' }),
    ).toBeInTheDocument();
  });
});
