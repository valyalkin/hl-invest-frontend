import type { CompanySummary } from '@/app/lib/definitions';
import { formatDate } from '@/app/lib/format';

type Kept = Pick<
  CompanySummary,
  'status' | 'sizeBuffer' | 'liquidityBuffer' | 'belowSince'
>;

/**
 * "Below size threshold (kept)" and "Below liquidity threshold (kept)" for an active company the
 * retain rules keep (003 FR-010, FR-011), with the first run it was below either threshold.
 */
export default function KeptNotes({
  company,
  className = 'text-xs text-warn',
}: {
  company: Kept;
  className?: string;
}) {
  if (company.status !== 'ACTIVE') {
    return null;
  }
  const notes = [
    company.sizeBuffer && 'Below size threshold (kept)',
    company.liquidityBuffer && 'Below liquidity threshold (kept)',
  ].filter((note): note is string => Boolean(note));
  if (notes.length === 0) {
    return null;
  }
  return (
    <span className={`flex flex-col ${className}`}>
      {notes.map((note) => (
        <span key={note}>{note}</span>
      ))}
      {company.belowSince && (
        <span>since {formatDate(company.belowSince)}</span>
      )}
    </span>
  );
}
