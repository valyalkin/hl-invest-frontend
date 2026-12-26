import type { FactCell as Cell, FactValue } from '@/app/lib/definitions';
import { formatDate } from '@/app/lib/format';
import {
  formatExact,
  formatFactAmount,
} from '@/app/ui/companies/format-amount';

const marker =
  'ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded px-0.5 text-[10px] font-bold ring-1';

const GAP_LABELS = {
  NOT_REPORTED: 'Not reported',
  NO_MAPPED_LINE: 'No mapped line',
  FAILED_CHECK: 'Failed check',
} as const;

const CHANGE_LABELS = {
  ORIGINAL: 'As first reported',
  RESTATEMENT: 'Restated',
  SPLIT: 'Adjusted for a stock split',
} as const;

/** "×4", "×1/10": the split ratio between the current value and the one it replaced. */
export function splitRatio(current: string, earlier: string): string | null {
  const ratio = Number(current) / Number(earlier);
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return null;
  }
  if (ratio >= 1) {
    return `×${Number(ratio.toFixed(2))}`;
  }
  return `×1/${Number((1 / ratio).toFixed(2))}`;
}

/** "10:1 on 10 Jun 2024, 4:1 on 31 Aug 2020": the splits applied to a share count (003 R-212). */
export function splitsLabel(value: FactValue): string {
  return (value.splitsApplied ?? [])
    .map((split) => `${split.ratio} on ${formatDate(split.effectiveDate)}`)
    .join(', ');
}

/** The value this one replaced: the latest earlier filing. */
function previous(cell: Cell): FactValue | undefined {
  return [...(cell.history ?? [])]
    .sort((a, b) => a.filing.filedOn.localeCompare(b.filing.filedOn))
    .at(-1);
}

function Filing({ value }: { value: FactValue }) {
  return (
    <>
      {value.filing.form} · {value.filing.accessionNumber} · filed{' '}
      {formatDate(value.filing.filedOn)} ·{' '}
      <a
        href={value.filing.url}
        className="text-brand-strong underline"
        target="_blank"
        rel="noreferrer"
      >
        filing
      </a>
    </>
  );
}

type Props = {
  cell: Cell | undefined;
  factName: string;
  primaryConcept: string | null;
  periodLabel: string;
  asOf: string;
};

/**
 * One fact for one year (web-routes.md "Facts table: display rules"). A value opens a keyboard
 * accessible disclosure with its provenance; a gap is never shown as 0.
 */
export default function FactCell({
  cell,
  factName,
  primaryConcept,
  periodLabel,
  asOf,
}: Props) {
  if (!cell) {
    return <span className="text-muted">·</span>;
  }
  if (cell.status === 'UNKNOWN_AS_OF') {
    return (
      <span className="text-xs text-muted">
        Not known on {formatDate(asOf)}
      </span>
    );
  }
  if (cell.status === 'GAP' || !cell.current) {
    const gap = cell.gap;
    const label =
      gap?.reason === 'FAILED_CHECK'
        ? `Failed check: ${gap.checkName ?? 'unknown'}`
        : GAP_LABELS[gap?.reason ?? 'NOT_REPORTED'];
    return (
      <div className="rounded bg-hatch px-1 text-xs text-ink-2">
        <span aria-hidden="true">— </span>
        <span>{label}</span>
        {gap?.reason === 'FAILED_CHECK' && gap.filing && (
          <details className="mt-1">
            <summary className="cursor-pointer text-muted">Details</summary>
            <p>
              Reported {gap.rawValue ?? '?'} {gap.rawUnit ?? ''} in{' '}
              {gap.filing.form} {gap.filing.accessionNumber}, filed{' '}
              {formatDate(gap.filing.filedOn)}
            </p>
          </details>
        )}
      </div>
    );
  }

  const value = cell.current;
  const adjusted = value.adjustedValue ?? null;
  const shown = adjusted ?? value.value;
  const basis = value.shareClassBasis ? ` in ${value.shareClassBasis}` : '';
  const history = cell.history ?? [];
  const earlier = previous(cell);
  const ratio =
    cell.splitAdjusted && earlier
      ? splitRatio(value.value, earlier.value)
      : null;
  const secondary =
    primaryConcept !== null &&
    value.concept !== primaryConcept &&
    !value.derivedFrom?.length;

  return (
    <details className="group">
      <summary
        className="cursor-pointer list-none whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-brand"
        aria-label={`${factName}, ${periodLabel}: ${formatFactAmount(shown, value.unit)}${basis}`}
      >
        {formatFactAmount(shown, value.unit)}
        {adjusted !== null && (
          <span
            className={`${marker} bg-brand-tint text-brand-strong ring-brand/30`}
            aria-label={`Adjusted to ${formatDate(asOf)} basis: ${splitsLabel(value)}`}
            title={`Adjusted to ${formatDate(asOf)} basis: ${splitsLabel(value)}`}
          >
            S+
          </span>
        )}
        {value.fallback && (
          <span
            className={`${marker} bg-warn-tint text-warn ring-warn/30`}
            aria-label={`Fallback line: ${value.concept}`}
            title={`Fallback line: ${value.concept}`}
          >
            F
          </span>
        )}
        {cell.restated && (
          <span
            className={`${marker} bg-line-soft text-ink-2 ring-line`}
            aria-label="Restated in a later filing"
            title="Restated in a later filing"
          >
            R
          </span>
        )}
        {cell.splitAdjusted && (
          <span
            className={`${marker} bg-line-soft text-ink-2 ring-line`}
            aria-label={`Adjusted for a stock split${ratio ? ` (${ratio})` : ''} in a later filing`}
            title={`Adjusted for a stock split${ratio ? ` (${ratio})` : ''} in a later filing`}
          >
            S
          </span>
        )}
      </summary>
      <div className="absolute z-10 mt-1 w-96 max-w-[90vw] rounded-md border border-line bg-surface p-3 text-left text-xs text-ink shadow-lg">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          {adjusted !== null ? (
            <>
              <dt className="text-muted">Value</dt>
              <dd className="tabular-nums">
                {formatExact(adjusted, value.unit)} (on the {formatDate(asOf)}{' '}
                share basis)
              </dd>
              <dt className="text-muted">As filed</dt>
              <dd className="tabular-nums">
                {formatExact(value.value, value.unit)}
              </dd>
              <dt className="text-muted">Splits applied</dt>
              <dd>{splitsLabel(value)}</dd>
            </>
          ) : (
            <>
              <dt className="text-muted">Value</dt>
              <dd className="tabular-nums">
                {formatExact(value.value, value.unit)}
              </dd>
            </>
          )}
          {value.shareClassBasis && (
            <>
              <dt className="text-muted">Basis</dt>
              <dd>in {value.shareClassBasis}</dd>
            </>
          )}
          <dt className="text-muted">Source</dt>
          <dd>SEC EDGAR</dd>
          <dt className="text-muted">Line</dt>
          <dd className="break-all">{value.concept}</dd>
          {value.fallback && (
            <>
              <dt className="text-muted">Fallback</dt>
              <dd>fallback for {factName}</dd>
            </>
          )}
          {secondary && (
            <>
              <dt className="text-muted">Note</dt>
              <dd>
                filled from a secondary line (most years use {primaryConcept})
              </dd>
            </>
          )}
          {value.derivedFrom && value.derivedFrom.length > 0 && (
            <>
              <dt className="text-muted">Derived</dt>
              <dd className="break-all">
                derived from {value.derivedFrom.join(' + ')}
              </dd>
            </>
          )}
          <dt className="text-muted">Filing</dt>
          <dd>
            <Filing value={value} />
          </dd>
          <dt className="text-muted">Period</dt>
          <dd>{periodLabel}</dd>
        </dl>
        {history.length > 0 && (
          <section
            aria-label="Earlier values"
            className="mt-2 border-t border-line pt-2"
          >
            <p className="font-semibold">Earlier values</p>
            <ul className="mt-1 flex flex-col gap-1">
              {history.map((old) => (
                <li key={`${old.filing.accessionNumber}-${old.value}`}>
                  <span className="tabular-nums">
                    {formatExact(old.value, old.unit)}
                  </span>{' '}
                  — {CHANGE_LABELS[old.changeKind]} · <Filing value={old} />
                </li>
              ))}
            </ul>
            <p className="mt-1 text-muted">
              Replaced by: {CHANGE_LABELS[value.changeKind]}
              {value.changeKind === 'SPLIT' && ratio ? ` (${ratio})` : ''}
            </p>
          </section>
        )}
      </div>
    </details>
  );
}
