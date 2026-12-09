import type { Metadata } from 'next';
import { Suspense } from 'react';
import Jobs from '@/app/ui/data-status/jobs';
import { DataStatusSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Data status',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">Data status</h1>
      <Suspense fallback={<DataStatusSkeleton />}>
        <Jobs />
      </Suspense>
    </div>
  );
}
