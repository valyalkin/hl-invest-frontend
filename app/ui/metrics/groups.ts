import type { MetricDefinition, ScorecardModel } from '@/app/lib/definitions';

/** Statement groups in docs/metrics.md order, with their headings. */
export const GROUPS: Record<MetricDefinition['statementGroup'], string> = {
  INCOME_STATEMENT: 'Income statement',
  BALANCE_SHEET: 'Balance sheet',
  CASH_FLOW: 'Cash flow',
  SHARES: 'Shares',
  FINANCIALS: 'Bank-specific',
  REIT: 'REIT-specific',
  MARKET: 'Market',
};

export const GROUP_ORDER = Object.keys(GROUPS) as Array<
  MetricDefinition['statementGroup']
>;

export const SCORECARD_ORDER: readonly ScorecardModel[] = [
  'GENERAL',
  'BANK',
  'INSURANCE',
  'REIT',
];
