import type { Route } from 'next';
import Link from 'next/link';
import {
  UNIVERSE_CHANGE_KINDS,
  type UniverseChange,
  type UniverseChangeKind,
  type UniverseChangePage,
} from '@/app/lib/definitions';
import { formatDate, formatMoneyCompact } from '@/app/lib/format';
import NotAdviceNotice from '@/app/ui/not-advice-notice';

const cell = 'px-3 py-2 text-left align-top';
const tab =
  'rounded-md border px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand';

export const KIND_LABELS: Record<UniverseChangeKind, string> = {
  ADMITTED: 'Admitted',
  NOT_ADMITTED: 'Not admitted',
  KEPT_BELOW_SIZE: 'Kept below size threshold',
  KEPT_BELOW_LIQUIDITY: 'Kept below liquidity threshold',
  DROPPED: 'Dropped',
  REACTIVATED: 'Reactivated',
  PRIMARY_CHANGED: 'Primary class changed',
};

const RULE_LABELS: Record<NonNullable<UniverseChange['rule']>, string> = {
  SIZE_MARKET_CAP: 'Market cap',
  SIZE_PUBLIC_FLOAT: 'Public float',
  LIQUIDITY: 'Typical daily traded value',
  PRIMARY_MOST_TRADED: 'Most traded class',
};

/** The `?changeKind=` value, or undefined for every kind. */
export function parseChangeKind(
  raw: string | string[] | undefined,
): UniverseChangeKind | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return UNIVERSE_CHANGE_KINDS.find((kind) => kind === value);
}

export function changeKindHref(kind?: UniverseChangeKind): Route {
  return `/data-status${kind ? `?changeKind=${kind}` : ''}#universe-review` as Route;
}

function Name({ change }: { change: UniverseChange }) {
  // A never-admitted company is not in the Companies list: plain text, no link (003 FR-014).
  if (!change.companyId) {
    return <span>{change.name}</span>;
  }
  return (
    <Link
      href={`/companies/${change.companyId}` as Route}
      className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
    >
      {change.name}
    </Link>
  );
}

function Measured({ change }: { change: UniverseChange }) {
  if (!change.measuredValue) {
    return <>—</>;
  }
  return (
    <span className="tabular-nums">
      {formatMoneyCompact(change.measuredValue)}
      {change.threshold && (
        <span className="text-muted">
          {' '}
          vs {formatMoneyCompact(change.threshold)}
        </span>
      )}
    </span>
  );
}

/**
 * The latest universe run's review list (003 US2, FR-014): changes grouped by kind, with the rule,
 * the measured value against its threshold and the since-date. Filter by kind with `?changeKind=`.
 */
export default function UniverseReview({
  changes,
  kind,
}: {
  changes: UniverseChangePage;
  kind?: UniverseChangeKind;
}) {
  const groups = UNIVERSE_CHANGE_KINDS.map(
    (each) => [each, changes.items.filter((c) => c.kind === each)] as const,
  ).filter(([, items]) => items.length > 0);
  return (
    <div className="flex flex-col gap-4">
      <NotAdviceNotice />
      <nav aria-label="Change kinds" className="flex flex-wrap gap-2">
        {[undefined, ...UNIVERSE_CHANGE_KINDS].map((each) => {
          const current = each === kind;
          return (
            <Link
              key={each ?? 'ALL'}
              href={changeKindHref(each)}
              aria-current={current ? 'page' : undefined}
              className={`${tab} ${current ? 'border-brand bg-brand-tint text-brand-strong' : 'border-line text-ink-2 hover:bg-line-soft'}`}
            >
              {each ? KIND_LABELS[each] : 'All'}
            </Link>
          );
        })}
      </nav>
      {changes.jobRunId === null ? (
        <p className="text-sm text-muted">No universe run yet.</p>
      ) : groups.length === 0 ? (
        <p className="text-sm text-muted">
          The latest universe run changed nothing
          {kind ? ` of this kind` : ''}.
        </p>
      ) : (
        groups.map(([each, items]) => (
          <div key={each} className="flex flex-col gap-2">
            <h3 className="font-semibold text-ink-2">
              {KIND_LABELS[each]} ({items.length})
            </h3>
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-sm">
                <caption className="sr-only">{KIND_LABELS[each]}</caption>
                <thead className="text-xs tracking-wide text-muted uppercase">
                  <tr>
                    <th scope="col" className={cell}>
                      Company
                    </th>
                    <th scope="col" className={cell}>
                      Rule
                    </th>
                    <th scope="col" className={cell}>
                      Measured vs threshold
                    </th>
                    <th scope="col" className={cell}>
                      Since
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {items.map((change) => (
                    <tr key={`${change.cik}-${change.kind}`}>
                      <th scope="row" className={`${cell} font-medium`}>
                        <Name change={change} />
                      </th>
                      <td className={cell}>
                        {change.rule ? RULE_LABELS[change.rule] : '—'}
                      </td>
                      <td className={cell}>
                        <Measured change={change} />
                      </td>
                      <td className={cell}>
                        {change.belowSince
                          ? formatDate(change.belowSince)
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
      {changes.page.totalPages > 1 && (
        <p className="text-xs text-muted">
          Showing the first {changes.items.length} of{' '}
          {changes.page.totalElements} changes.
        </p>
      )}
    </div>
  );
}
