import type { Metadata } from 'next';
import { Suspense } from 'react';
import type { SearchParams } from '@/app/lib/company-query';
import Companies from '@/app/ui/companies/companies';
import NotAdviceNotice from '@/app/ui/not-advice-notice';
import { CompaniesSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Companies',
  robots: { index: false, follow: false },
};

export default function Page(props: { searchParams: Promise<SearchParams> }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">Companies</h1>
      <NotAdviceNotice />
      <Suspense fallback={<CompaniesSkeleton />}>
        <Companies searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
