import type { Metadata } from 'next';
import { Suspense } from 'react';
import LandingSection from '@/app/ui/landing/landing-section';

export const metadata: Metadata = {
  title: { absolute: 'HL Invest' },
};

/** `/`: public and indexable; no user data (contracts/web-routes.md). */
export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-4xl font-bold text-brand-strong">
        HL Invest
      </h1>
      <p className="text-lg text-ink-2">
        Finds wonderful companies when they go on sale. Decision support, not
        financial advice.
      </p>
      <Suspense fallback={<div className="h-10" />}>
        <LandingSection searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
