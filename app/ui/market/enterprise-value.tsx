import type { EnterpriseValue as Ev } from '@/app/lib/definitions';
import { formatMoneyCompact } from '@/app/lib/format';
import ConvertedAmount from '@/app/ui/market/converted-amount';
import InfoTooltip from '@/app/ui/market/info-tooltip';

const NOT_MEANINGFUL: Record<string, string> = {
  BANK: 'n/m (bank)',
  INSURANCE: 'n/m (insurer)',
};

const UNAVAILABLE: Record<string, string> = {
  NO_TOTAL_DEBT: 'total debt not reported',
  NO_CASH: 'cash not reported',
  NO_MARKET_CAP: 'no market cap',
};

const EXCLUSIONS =
  'Excludes operating leases, preferred equity and minority interests';

function fiscalYear(year: number | null | undefined): string {
  return year ? ` (FY${year})` : '';
}

/**
 * Enterprise value = market cap + total debt − cash (spec FR-008a): the value with its inputs and
 * fiscal years; "n/m" for banks and insurers, whose debt and cash are their business; "—" with the
 * reason when an input is missing. Never computed with a missing input taken as zero, except debt
 * for a company reviewed as debt-free, which says "no debt (reviewed)" (market-rules 1.6.0).
 */
export default function EnterpriseValue({ ev }: { ev: Ev }) {
  if (ev.status === 'NOT_MEANINGFUL') {
    return (
      <InfoTooltip label={NOT_MEANINGFUL[ev.reason ?? ''] ?? 'n/m'}>
        Not meaningful: for banks and insurers, debt and cash are part of how
        they operate.
      </InfoTooltip>
    );
  }
  if (ev.status !== 'VALUE' || !ev.value) {
    const reason = UNAVAILABLE[ev.reason ?? ''] ?? 'an input is missing';
    return (
      <span className="inline-flex flex-col gap-1">
        <InfoTooltip label="—">Unavailable: {reason}.</InfoTooltip>
        <span className="text-xs text-muted">{reason}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <InfoTooltip label={formatMoneyCompact(ev.value)}>
        Enterprise value = market cap + total debt − cash. Total debt{' '}
        {ev.debtReviewedNone
          ? 'none (the company was reviewed as carrying no debt)'
          : ev.totalDebt
            ? formatMoneyCompact(ev.totalDebt)
            : '—'}
        {fiscalYear(ev.debtFiscalYear)}, cash{' '}
        {ev.cash ? formatMoneyCompact(ev.cash) : '—'}
        {fiscalYear(ev.cashFiscalYear)}. {ev.note ?? EXCLUSIONS}.
      </InfoTooltip>
      {ev.debtReviewedNone ? (
        <span className="text-xs text-muted">no debt (reviewed)</span>
      ) : null}
      <ConvertedAmount converted={ev.converted} />
    </span>
  );
}
