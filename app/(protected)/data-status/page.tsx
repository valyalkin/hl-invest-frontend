import type { Metadata } from 'next';
import { Suspense } from 'react';
import Coverage from '@/app/ui/data-status/coverage';
import Jobs from '@/app/ui/data-status/jobs';
import PriceCoverageSection from '@/app/ui/data-status/price-coverage-section';
import UniverseReviewSection from '@/app/ui/data-status/universe-review-section';
import { CoverageSkeleton, DataStatusSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Data status',
  robots: { index: false, follow: false },
};

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">Data status</h1>
      <Suspense fallback={<DataStatusSkeleton />}>
        <Jobs />
      </Suspense>
      <section
        id="coverage"
        aria-labelledby="coverage-heading"
        className="flex flex-col gap-4 pt-4"
      >
        <h2
          id="coverage-heading"
          className="font-display text-xl font-bold text-ink"
        >
          Coverage
        </h2>
        <Suspense fallback={<CoverageSkeleton />}>
          <Coverage searchParams={props.searchParams} />
        </Suspense>
      </section>
      <section
        id="price-coverage"
        aria-labelledby="price-coverage-heading"
        className="flex flex-col gap-4 pt-4"
      >
        <h2
          id="price-coverage-heading"
          className="font-display text-xl font-bold text-ink"
        >
          Price coverage
        </h2>
        <Suspense fallback={<CoverageSkeleton />}>
          <PriceCoverageSection searchParams={props.searchParams} />
        </Suspense>
      </section>
      <section
        id="universe-review"
        aria-labelledby="universe-review-heading"
        className="flex flex-col gap-4 pt-4"
      >
        <h2
          id="universe-review-heading"
          className="font-display text-xl font-bold text-ink"
        >
          Universe review
        </h2>
        <Suspense fallback={<CoverageSkeleton />}>
          <UniverseReviewSection searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
