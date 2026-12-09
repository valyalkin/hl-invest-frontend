import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { DataStatusSkeleton, ProfileCardSkeleton } from '@/app/ui/skeletons';

it('skeletons are hidden from assistive technology', () => {
  render(
    <>
      <ProfileCardSkeleton />
      <DataStatusSkeleton />
    </>,
  );
  expect(screen.getByTestId('profile-skeleton')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
  expect(screen.getByTestId('data-status-skeleton')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
});
