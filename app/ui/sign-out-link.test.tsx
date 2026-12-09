import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import SignOutLink from '@/app/ui/sign-out-link';

it('links to the SDK logout route', () => {
  render(<SignOutLink />);
  expect(screen.getByRole('link', { name: 'Sign out' })).toHaveAttribute(
    'href',
    '/auth/logout',
  );
});
