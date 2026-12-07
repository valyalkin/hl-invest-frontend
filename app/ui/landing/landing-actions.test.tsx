import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import LandingActions from '@/app/ui/landing/landing-actions';

it('signed out: Sign in goes to the SDK login route', () => {
  render(<LandingActions signedIn={false} />);
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/auth/login',
  );
  expect(screen.queryByRole('link', { name: 'Open the app' })).toBeNull();
});

it('signed in: Open the app goes to Home', () => {
  render(<LandingActions signedIn />);
  expect(screen.getByRole('link', { name: 'Open the app' })).toHaveAttribute(
    'href',
    '/home',
  );
  expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
});
