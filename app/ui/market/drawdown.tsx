import type { Money } from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyPrice,
  formatRatioPercent,
} from '@/app/lib/format';
import InfoTooltip from '@/app/ui/market/info-tooltip';

/** Shown wherever drawdown is (spec FR-020): a fall marks where to look, not what to buy. */
export const DRAWDOWN_NOTE =
  'A fall in price says nothing about value on its own';

/**
 * Drawdown from the 52-week high, with its formula and inputs on hover and focus. `withNote`
 * adds the fixed note below (the company page); the list shows the note once in its header.
 */
export default function Drawdown({
  drawdown,
  close,
  high52w,
  high52wDate,
  withNote = false,
}: {
  drawdown: string;
  close: Money;
  high52w: Money;
  high52wDate: string;
  withNote?: boolean;
}) {
  return (
    <span className="inline-flex flex-col gap-1">
      <InfoTooltip label={formatRatioPercent(drawdown)}>
        Drawdown = close ÷ 52-week high − 1 = {formatMoneyPrice(close)} ÷{' '}
        {formatMoneyPrice(high52w)} − 1. High on {formatDate(high52wDate)}.
      </InfoTooltip>
      {withNote && <span className="text-xs text-muted">{DRAWDOWN_NOTE}</span>}
    </span>
  );
}
