import type {
  CompanyDetail,
  CompanyMarketMeasures,
  PriceBasis,
  PriceRange,
  PriceSeries,
} from '@/app/lib/definitions';
import {
  formatDate,
  formatMoneyCompact,
  formatMoneyPrice,
} from '@/app/lib/format';
import StaleBadge from '@/app/ui/data-status/stale-badge';
import LocalTime from '@/app/ui/local-time';
import Drawdown from '@/app/ui/market/drawdown';
import EnterpriseValue from '@/app/ui/market/enterprise-value';
import ConvertedAmount from '@/app/ui/market/converted-amount';
import MarketCap from '@/app/ui/market/market-cap';
import PriceChart, { type ChartEmpty } from '@/app/ui/market/price-chart';

const DAY_MS = 86_400_000;

/** Whole weeks between two calendar dates. */
function weeksBetween(from: string, to: string): number {
  return Math.floor((Date.parse(to) - Date.parse(from)) / (7 * DAY_MS));
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">
        {term}
      </dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  );
}

/**
 * The company page's price section (003 US1, web-routes.md): close, 52-week high, drawdown with its
 * note, market cap, EV and typical daily traded value as the worker stored them for the trading
 * day of `asOf`, then the chart. A past `asOf` says prices are by trading date.
 */
export default function PriceSection({
  company,
  measures,
  series,
  chartEmpty,
  query,
  range,
  basis,
}: {
  company: CompanyDetail;
  measures: CompanyMarketMeasures | null;
  series?: PriceSeries;
  chartEmpty?: ChartEmpty;
  query: Readonly<Record<string, string | undefined>>;
  range: PriceRange;
  basis: PriceBasis;
}) {
  const primary =
    measures?.listings.find((listing) => listing.primary) ??
    measures?.listings[0];
  const listedFrom = company.listingDetails.find(
    (listing) => listing.id === primary?.listingId,
  )?.listedFrom;
  const empty: ChartEmpty | undefined =
    chartEmpty ?? (measures === null ? 'UNAVAILABLE' : undefined);

  return (
    <section aria-labelledby="price-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 id="price-heading" className="text-lg font-semibold text-ink">
          Price
        </h2>
        {measures?.stale && primary && (
          <span className="inline-flex items-center gap-2 text-xs text-muted">
            <StaleBadge />
            last price {formatDate(primary.tradeDate)}
          </span>
        )}
      </div>
      {measures?.note && (
        <p role="status" className="text-sm text-ink-2">
          {measures.note}
        </p>
      )}
      {primary && measures ? (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Fact term="Close">
            {formatMoneyPrice(primary.close)}
            <ConvertedAmount converted={primary.closeConverted} kind="price" />
            <span className="block text-xs text-muted">
              {formatDate(primary.tradeDate)}
            </span>
          </Fact>
          <Fact term="52-week high">
            {formatMoneyPrice(primary.high52w)}
            <span className="block text-xs text-muted">
              {primary.highWindow === 'SINCE_LISTING' && listedFrom
                ? `high since listing (${weeksBetween(listedFrom, primary.tradeDate)} weeks)`
                : formatDate(primary.high52wDate)}
            </span>
          </Fact>
          <Fact term="Drawdown">
            <Drawdown
              drawdown={primary.drawdown}
              close={primary.close}
              high52w={primary.high52w}
              high52wDate={primary.high52wDate}
              withNote
            />
          </Fact>
          <Fact term="Market cap">
            <MarketCap
              marketCap={measures.marketCap}
              partial={measures.marketCapPartial}
              sharesAsOf={measures.sharesAsOf}
              missingClasses={measures.missingClasses}
              assumedClasses={measures.assumedClasses}
              converted={measures.marketCapConverted}
            />
          </Fact>
          <Fact term="Enterprise value">
            {measures.enterpriseValue ? (
              <EnterpriseValue ev={measures.enterpriseValue} />
            ) : (
              '—'
            )}
          </Fact>
          <Fact term="Typical daily traded value">
            {primary.adtv ? formatMoneyCompact(primary.adtv) : '—'}
            <ConvertedAmount converted={primary.adtvConverted} />
          </Fact>
        </dl>
      ) : (
        <p className="text-sm text-muted">
          {measures === null
            ? 'Market data unavailable.'
            : 'No prices yet for this date.'}
        </p>
      )}
      <PriceChart
        companyId={company.id}
        query={query}
        range={range}
        basis={basis}
        series={series}
        empty={empty}
      />
      {series?.retrievedAt && (
        <p className="text-xs text-muted">
          Source: {series.source}, retrieved{' '}
          <LocalTime iso={series.retrievedAt} />
          {primary && ` · ${primary.rulesVersion}`}
        </p>
      )}
    </section>
  );
}
