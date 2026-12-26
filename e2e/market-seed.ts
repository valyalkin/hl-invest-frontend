import { sql } from './support';

/**
 * 003 market rows written straight into the tables, as the worker's prices-daily job would
 * (003 data-model.md). Shared by the price and Companies-list specs.
 */
export const RULES = 'market-rules@1.0.0';

/** An ACTIVE company with one primary listing; returns nothing, ids are fixed by the caller. */
export function marketCompany(
  id: string,
  listingId: string,
  cik: number,
  name: string,
  ticker: string,
) {
  sql(
    `INSERT INTO companies (id, cik, name, former_names, country, reporting_standard, sic_code,
                            sic_description, scorecard_model, cyclical, fiscal_year_end,
                            public_float, public_float_as_of, public_float_source, status,
                            size_unknown, below_retain_count, first_seen_at, last_evaluated_at,
                            universe_rules_version, size_measure, class_facts_loaded_at)
     VALUES ('${id}', ${cik}, '${name}', '{}', 'US', 'US_GAAP', 3571, 'Electronic Computers',
             'GENERAL', false, '0928', 2628553000000, '2024-03-29', 'EDGAR', 'ACTIVE', false, 0,
             now(), now(), 'universe-rules@e2e', 'MARKET_CAP', now());
     INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order,
                           listed_from, security_type, provider_symbol, history_loaded_at,
                           primary_reason)
     VALUES ('${listingId}', '${id}', 'XNAS', '${ticker}', 'USD', true, 1, '2007-01-03',
             'COMMON_STOCK', '${ticker}.US', now(), 'ONLY_LISTING')`,
  );
}

/** Daily bars from `closes` (date → close), with their trading days. */
export function bars(listingId: string, closes: Record<string, string>) {
  const rows = Object.entries(closes)
    .map(
      ([day, close]) =>
        `('${listingId}', '${day}', ${close}, ${close}, ${close}, ${close}, 1000000, 'USD', 'EODHD', now())`,
    )
    .join(', ');
  const days = Object.keys(closes)
    .map((day) => `('US', '${day}', 'EODHD', now())`)
    .join(', ');
  sql(
    `INSERT INTO trading_days (market, trade_date, source, retrieved_at) VALUES ${days}
       ON CONFLICT DO NOTHING;
     INSERT INTO price_bars (listing_id, trade_date, open, high, low, close, volume, currency,
                             source, received_at) VALUES ${rows}`,
  );
}

export function split(
  listingId: string,
  effective: string,
  numerator: number,
  denominator: number,
) {
  sql(
    `INSERT INTO corporate_actions (id, listing_id, kind, effective_date, ratio_numerator,
                                    ratio_denominator, source, retrieved_at)
     VALUES (gen_random_uuid(), '${listingId}', 'SPLIT', '${effective}', ${numerator},
             ${denominator}, 'EODHD', now())`,
  );
}

type Measure = {
  companyId: string;
  listingId: string;
  day: string;
  close: string;
  high: string;
  highDay: string;
  drawdown: string;
  marketCap: string;
  /** False for a further class of the same company: one company row per day. */
  companyRow?: boolean;
};

/** The listing and company measures of one day, and (with `latest`) the Companies list row. */
export function measure(m: Measure, latest = false) {
  sql(
    `INSERT INTO listing_market_measures (listing_id, trade_date, close, high_52w, high_52w_date,
                                          drawdown, high_window_kind, adtv_usd, computed_at,
                                          rules_version)
     VALUES ('${m.listingId}', '${m.day}', ${m.close}, ${m.high}, '${m.highDay}', ${m.drawdown},
             'FULL', 25000000, now(), '${RULES}');
  `,
  );
  if (m.companyRow === false) {
    return;
  }
  sql(
    `INSERT INTO company_market_measures (company_id, trade_date, market_cap, market_cap_currency,
                                          market_cap_partial, shares_as_of, enterprise_value,
                                          ev_status, total_debt, cash, debt_fiscal_year,
                                          cash_fiscal_year, primary_listing_id, computed_at,
                                          rules_version)
     VALUES ('${m.companyId}', '${m.day}', ${m.marketCap}, 'USD', false, '2024-10-18',
             ${m.marketCap} + 60000000000, 'VALUE', 90000000000, 30000000000, 2024, 2024,
             '${m.listingId}', now(), '${RULES}')`,
  );
  if (latest) {
    sql(
      `INSERT INTO company_market_latest (company_id, trade_date, primary_listing_id, close,
                                          currency, drawdown, high_52w, high_52w_date,
                                          high_window_kind, market_cap, market_cap_partial,
                                          enterprise_value, ev_status, adtv_usd, updated_at)
       VALUES ('${m.companyId}', '${m.day}', '${m.listingId}', ${m.close}, 'USD', ${m.drawdown},
               ${m.high}, '${m.highDay}', 'FULL', ${m.marketCap}, false,
               ${m.marketCap} + 60000000000, 'VALUE', 25000000, now())`,
    );
  }
}

export function clearMarket() {
  sql('TRUNCATE companies, trading_days CASCADE');
}
