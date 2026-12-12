import type { Route } from 'next';
import Link from 'next/link';
import type {
  FactPeriod,
  FactRow,
  FactTable,
  MetricDefinition,
  ScorecardModel,
} from '@/app/lib/definitions';
import FactCell from '@/app/ui/companies/fact-cell';

const GROUPS: Record<MetricDefinition['statementGroup'], string> = {
  INCOME_STATEMENT: 'Income statement',
  BALANCE_SHEET: 'Balance sheet',
  CASH_FLOW: 'Cash flow',
  SHARES: 'Shares',
  FINANCIALS: 'Bank-specific',
  REIT: 'REIT-specific',
};
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function monthYear(iso: string): string {
  const [year, month] = iso.split('-').map(Number);
  return `${MONTHS[(month ?? 1) - 1]} ${year}`;
}

/** A year ending late December or in the first week of January counts as a December year. */
function endsInDecember(periodEnd: string): boolean {
  const [, month, day] = periodEnd.split('-').map(Number);
  return month === 12 || (month === 1 && (day ?? 31) <= 7);
}

/** "FY2024", "FY2024 (Feb 2024 – Jan 2025)", "Transition (Jan 2024 – Jun 2024)". */
export function periodLabel(period: FactPeriod): string {
  const range = period.periodStart
    ? `${monthYear(period.periodStart)} – ${monthYear(period.periodEnd)}`
    : monthYear(period.periodEnd);
  if (period.kind === 'TRANSITION') {
    return `Transition (${range})`;
  }
  return endsInDecember(period.periodEnd)
    ? `FY${period.fiscalYear}`
    : `FY${period.fiscalYear} (${range})`;
}

type Props = {
  companyId: string;
  table: FactTable;
  metrics: readonly MetricDefinition[];
  scorecard: ScorecardModel;
  showAll: boolean;
  asOf?: string;
};

/**
 * Facts × fiscal years (web-routes.md "Facts table: display rules"): groups in guide order, newest
 * year first, sticky first column and header. Facts that do not apply to the company's scorecard
 * and hold no values sit behind "Show all facts".
 */
export default function FactsTable({
  companyId,
  table,
  metrics,
  scorecard,
  showAll,
  asOf,
}: Props) {
  const rows = new Map<string, FactRow>(
    table.rows.map((row) => [row.factKey, row]),
  );
  const periods = [...table.periods]
    .map((period, index) => ({ period, index }))
    .sort((a, b) => b.period.periodEnd.localeCompare(a.period.periodEnd));
  const visible = (metric: MetricDefinition) =>
    showAll ||
    metric.scorecards.includes(scorecard) ||
    (rows.get(metric.key)?.cells.length ?? 0) > 0;
  const hidden = metrics.filter((metric) => !visible(metric)).length;
  const groups = Object.keys(GROUPS) as MetricDefinition['statementGroup'][];

  const toggle = new URLSearchParams();
  if (asOf) toggle.set('asOf', asOf);
  if (!showAll) toggle.set('showAll', '1');
  const toggleHref = `/companies/${companyId}${toggle.size ? `?${toggle.toString()}` : ''}`;

  if (periods.length === 0) {
    return (
      <p className="text-ink-2">
        No annual facts loaded for this company
        {asOf ? ' on this date' : ' yet'}.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="max-h-[75vh] overflow-auto rounded-xl border border-line bg-surface">
        <table className="text-sm">
          <caption className="sr-only">Annual facts</caption>
          <thead className="sticky top-0 z-20 bg-surface-2 text-xs text-muted">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-30 bg-surface-2 px-3 py-2 text-left"
              >
                Fact
              </th>
              {periods.map(({ period, index }) => (
                <th
                  key={index}
                  scope="col"
                  className="px-3 py-2 text-right font-semibold whitespace-nowrap"
                >
                  {periodLabel(period)}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group) => {
            const members = metrics.filter(
              (metric) => metric.statementGroup === group && visible(metric),
            );
            if (members.length === 0) return null;
            return (
              <tbody key={group} className="divide-y divide-line-soft">
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={periods.length + 1}
                    className="sticky left-0 bg-line-soft px-3 py-1.5 text-left text-xs font-semibold tracking-wide text-ink-2 uppercase"
                  >
                    {GROUPS[group]}
                  </th>
                </tr>
                {members.map((metric) => {
                  const row = rows.get(metric.key);
                  const cells = new Map(
                    (row?.cells ?? []).map((cell) => [cell.periodIndex, cell]),
                  );
                  return (
                    <tr key={metric.key}>
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-surface px-3 py-2 text-left font-medium whitespace-nowrap"
                      >
                        {metric.name}
                      </th>
                      {periods.map(({ period, index }) => (
                        <td
                          key={index}
                          className="relative px-3 py-2 text-right align-top"
                        >
                          <FactCell
                            cell={cells.get(index)}
                            factName={metric.name}
                            primaryConcept={row?.primaryConcept ?? null}
                            periodLabel={periodLabel(period)}
                            asOf={table.asOf}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>
      {(hidden > 0 || showAll) && (
        <Link
          href={toggleHref as Route}
          className="self-start text-sm text-brand-strong underline"
        >
          {showAll
            ? 'Hide facts that do not apply'
            : `Show all facts (${hidden} more)`}
        </Link>
      )}
    </div>
  );
}
