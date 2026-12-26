import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ensureMyProfile } from '@/app/lib/data';
import BaseCurrencyForm from '@/app/ui/settings/base-currency-form';

export const metadata: Metadata = {
  title: 'Settings',
  robots: { index: false, follow: false },
};

async function CurrentSettings() {
  const profile = await ensureMyProfile('/settings');
  return <BaseCurrencyForm current={profile.baseCurrency} />;
}

export default function Page() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-2xl font-bold text-ink">Settings</h1>
      <section className="rounded-xl border border-line bg-surface-2 p-5">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading settings…</p>}
        >
          <CurrentSettings />
        </Suspense>
      </section>
    </div>
  );
}
