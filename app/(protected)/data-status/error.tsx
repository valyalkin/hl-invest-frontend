'use client';

import ErrorPanel from '@/app/ui/error-panel';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorPanel error={error} reset={reset} boundary="data-status" />;
}
