import type { RunBadge } from '@/app/lib/format';

const STYLES: Record<RunBadge, string> = {
  Succeeded: 'bg-brand-tint text-brand-strong ring-brand/30',
  Running: 'bg-warn-tint text-warn ring-warn/30',
  Failed: 'bg-error-tint text-error ring-error/30',
  'Timed out': 'bg-error-tint text-error ring-error/30',
};

/** The run's state as text, coloured as a second cue only. */
export default function RunStatusBadge({ status }: { status: RunBadge }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
