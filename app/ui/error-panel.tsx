'use client';

import { useRouter } from 'next/navigation';
import { useEffect, startTransition } from 'react';
import { reportClientError } from '@/app/lib/report-client-error';

/**
 * What a failed protected page shows (US5): a friendly message, Try again, and at most a reference
 * to quote. Never the status, the message or a stack.
 */
export default function ErrorPanel({
  error,
  reset,
  boundary,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  boundary: string;
}) {
  const router = useRouter();

  useEffect(() => {
    reportClientError(error, boundary);
  }, [error, boundary]);

  return (
    <section
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-6"
    >
      <h1 className="font-display text-xl font-bold text-ink">
        Something went wrong
      </h1>
      <p className="text-ink-2">
        This page could not be loaded. Please try again in a moment.
      </p>
      {error.digest ? (
        <p className="text-sm text-muted">Reference: {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
        className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Try again
      </button>
    </section>
  );
}
