import type { Metadata } from 'next';
import { Suspense } from 'react';
import Profile from '@/app/ui/home/profile';
import { ProfileCardSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Home',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={<ProfileCardSkeleton />}>
      <Profile />
    </Suspense>
  );
}
