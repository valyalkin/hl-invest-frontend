import type { Metadata } from 'next';
import { Suspense } from 'react';
import MetricsGuide from '@/app/ui/metrics/metrics-guide';
import { MetricsGuideSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Metrics guide',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">
        Metrics guide
      </h1>
      <section
        aria-labelledby="how-to-read"
        className="rounded-xl border border-line bg-surface-2 p-5 text-ink-2"
      >
        <h2 id="how-to-read" className="font-semibold text-ink">
          How to read this
        </h2>
        <p className="mt-2">
          Every fact is a number a company reported in its annual report to the
          SEC, shown as filed. Nothing here is computed into a ratio or a score
          yet. When a value is missing or failed a check it is shown as a gap
          with its reason, never as zero.
        </p>
      </section>
      <Suspense fallback={<MetricsGuideSkeleton />}>
        <MetricsGuide />
      </Suspense>
    </div>
  );
}
