import type { Route } from 'next';
import Link from 'next/link';
import type { CompanySummary } from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyCompact,
  formatMoneyPrice,
  inactiveReasonLabel,
  scorecardLabel,
} from '@/app/lib/format';
import KeptNotes from '@/app/ui/companies/kept-notes';
import StaleBadge from '@/app/ui/data-status/stale-badge';
import Drawdown, { DRAWDOWN_NOTE } from '@/app/ui/market/drawdown';
import EnterpriseValue from '@/app/ui/market/enterprise-value';
import ConvertedAmount from '@/app/ui/market/converted-amount';
import MarketCap from '@/app/ui/market/market-cap';

const cell = 'px-3 py-2 text-left align-top';
const badge =
  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1';

const EXCHANGE_NAMES = { XNYS: 'NYSE', XNAS: 'Nasdaq' } as const;

function Float({ company }: { company: CompanySummary }) {
  if (company.sizeUnknown || !company.publicFloat) {
    return (
      <span className={`${badge} bg-warn-tint text-warn ring-warn/30`}>
        Size unknown
      </span>
    );
  }
  return (
    <div className="flex flex-col">
      <span className="tabular-nums">
        {formatMoneyCompact(company.publicFloat)}
      </span>
      {company.publicFloatAsOf && (
        <span className="text-xs text-muted">
          as of {formatDate(company.publicFloatAsOf)}
        </span>
      )}
    </div>
  );
}

/** The market columns (003 US1); one "No market data" cell when the company has no prices yet. */
function MarketCells({ company }: { company: CompanySummary }) {
  const market = company.market;
  if (!market) {
    return (
      <td className={cell} colSpan={5}>
        <span className="text-xs text-muted">No market data</span>
      </td>
    );
  }
  return (
    <>
      <td className={cell}>
        <div className="flex flex-col">
          <span className="tabular-nums">{formatMoneyPrice(market.close)}</span>
          <ConvertedAmount converted={market.closeConverted} kind="price" />
          <span className="text-xs text-muted">
            {formatDate(market.tradeDate)}
          </span>
          {market.stale && <StaleBadge />}
        </div>
      </td>
      <td className={`${cell} tabular-nums`}>
        <Drawdown
          drawdown={market.drawdown}
          close={market.close}
          high52w={market.high52w}
          high52wDate={market.high52wDate}
        />
      </td>
      <td className={`${cell} tabular-nums`}>
        <MarketCap
          marketCap={market.marketCap}
          partial={market.marketCapPartial ?? false}
          assumed={market.marketCapAssumed ?? false}
          converted={market.marketCapConverted}
        />
      </td>
      <td className={`${cell} tabular-nums`}>
        <EnterpriseValue ev={market.enterpriseValue} />
      </td>
      <td className={`${cell} tabular-nums`}>
        {market.adtv ? formatMoneyCompact(market.adtv) : '—'}
        <ConvertedAmount converted={market.adtvConverted} />
      </td>
    </>
  );
}

function Status({ company }: { company: CompanySummary }) {
  if (company.status === 'ACTIVE') {
    return (
      <div className="flex flex-col">
        <span>Active</span>
        <KeptNotes company={company} />
      </div>
    );
  }
  return (
    <div className="flex flex-col">
      <span>Inactive</span>
      {company.inactiveReason && (
        <span className="text-xs text-muted">
          {inactiveReasonLabel(company.inactiveReason)}
          {company.inactiveSince &&
            ` since ${formatDate(company.inactiveSince)}`}
        </span>
      )}
    </div>
  );
}

/**
 * One page of the universe (002 US1, 003 US1, contracts/web-routes.md `/companies`). Without any
 * market data on the page a banner says so instead of a column of empty cells.
 */
export default function CompaniesTable({
  companies,
}: {
  companies: readonly CompanySummary[];
}) {
  const anyMarket = companies.some((company) => company.market);
  return (
    <div className="flex flex-col gap-2">
      {anyMarket ? (
        <p className="text-xs text-muted">Drawdown: {DRAWDOWN_NOTE}.</p>
      ) : (
        <p
          role="status"
          className="rounded-lg border border-line bg-surface-2 px-4 py-2 text-sm text-ink-2"
        >
          Market data unavailable: prices are not loaded yet.
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <caption className="sr-only">Companies</caption>
          <thead className="text-xs tracking-wide text-muted uppercase">
            <tr>
              <th scope="col" className={cell}>
                Company
              </th>
              <th scope="col" className={cell}>
                Ticker
              </th>
              <th scope="col" className={cell}>
                Sector
              </th>
              <th scope="col" className={cell}>
                Scorecard
              </th>
              <th scope="col" className={cell}>
                Public float
              </th>
              <th scope="col" className={`${cell} text-right`}>
                Years
              </th>
              <th scope="col" className={cell}>
                Close
              </th>
              <th scope="col" className={cell}>
                Drawdown
              </th>
              <th scope="col" className={cell}>
                Market cap
              </th>
              <th scope="col" className={cell}>
                Enterprise value
              </th>
              <th scope="col" className={cell}>
                Typical daily traded value
              </th>
              <th scope="col" className={cell}>
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {companies.map((company) => {
              const listing = company.listings[0];
              return (
                <tr key={company.id}>
                  <th scope="row" className={`${cell} font-medium`}>
                    <Link
                      href={`/companies/${company.id}` as Route}
                      className="text-brand-strong hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      {company.name}
                    </Link>
                  </th>
                  <td className={cell}>
                    {listing ? (
                      <>
                        <span className="font-mono font-semibold">
                          {listing.ticker}
                        </span>{' '}
                        <span className="text-muted">
                          {EXCHANGE_NAMES[listing.exchange]}
                        </span>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className={cell}>{company.sector ?? '—'}</td>
                  <td className={cell}>
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`${badge} bg-brand-tint text-brand-strong ring-brand/30`}
                      >
                        {scorecardLabel(company.scorecardModel)}
                      </span>
                      {company.cyclical && (
                        <span
                          className={`${badge} bg-line-soft text-ink-2 ring-line`}
                        >
                          Cyclical
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={cell}>
                    <Float company={company} />
                  </td>
                  <td className={`${cell} text-right tabular-nums`}>
                    {company.yearsAvailable ?? '—'}
                  </td>
                  <MarketCells company={company} />
                  <td className={cell}>
                    <Status company={company} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
