import { expect, test, type Page } from '@playwright/test';
import { signIn, sql } from './support';

/**
 * 002 US2 against the real stack (US2-AS1…AS8). Companies, filings, facts and gaps are written
 * straight into the tables, as the worker's jobs would, then removed again.
 */
const APPLE = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';
const JNJ = '7c2a1d63-8e1f-4a5b-9d66-3a3b9b2e4f21';
const JPM = '8d3b2e74-9f2a-4b6c-8e77-4b4cac3f5a32';
const GONE = '9e4c3f85-0a3b-4c7d-9f88-5c5dbd4a6b43';
const NVDA = 'af5d4096-1b4c-4d8e-8a99-6d6ece5b7c54';

const RULES = 'fact-rules@1.0.1';

function company(
  id: string,
  cik: number,
  name: string,
  ticker: string,
  scorecard: string,
  extra: { status?: string; reason?: string; since?: string } = {},
) {
  const status = extra.status ?? 'ACTIVE';
  sql(
    `WITH c AS (
       INSERT INTO companies (id, cik, name, former_names, country, reporting_standard, sic_code,
                              sic_description, scorecard_model, cyclical, fiscal_year_end,
                              public_float, public_float_as_of, public_float_source, status,
                              inactive_reason, inactive_since, size_unknown, below_retain_count,
                              first_seen_at, last_evaluated_at, universe_rules_version,
                              facts_loaded_rules_version, facts_loaded_at)
       VALUES ('${id}', ${cik}, '${name}', '{}', 'US', 'US_GAAP', 3571, 'Electronic Computers',
               '${scorecard}', false, '0928', 2628553000000, '2024-03-29', 'EDGAR', '${status}',
               ${extra.reason ? `'${extra.reason}'` : 'NULL'}, ${extra.since ? `'${extra.since}'` : 'NULL'},
               false, 0, now(), now(), 'universe-rules@e2e', '${RULES}', now())
       RETURNING id)
     INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order, listed_from)
     SELECT gen_random_uuid(), id, 'XNAS', '${ticker}', 'USD', true, 1, '2026-12-01' FROM c`,
  );
}

function filing(accession: string, companyId: string, filedOn: string) {
  sql(
    `INSERT INTO filings (accession_number, company_id, form, filed_on, period_end, source)
     VALUES ('${accession}', '${companyId}', '10-K', '${filedOn}', NULL, 'EDGAR')`,
  );
}

type Fact = {
  companyId: string;
  key: string;
  year: number;
  start: string;
  end: string;
  value: string;
  unit?: string;
  concept: string;
  fallback?: boolean;
  accession: string;
  filedOn: string;
  change?: 'ORIGINAL' | 'RESTATEMENT' | 'SPLIT';
};

function fact(f: Fact) {
  const unit = f.unit ?? 'USD';
  const currency = unit === 'shares' ? 'NULL' : `'USD'`;
  sql(
    `INSERT INTO financial_facts (id, company_id, fact_key, period_kind, fiscal_year, period_start,
                                  period_end, value, unit, currency, concept, is_fallback,
                                  derived_from, accession_number, filed_on, source, retrieved_at,
                                  rules_version, change_kind)
     VALUES (gen_random_uuid(), '${f.companyId}', '${f.key}', 'ANNUAL', ${f.year}, '${f.start}',
             '${f.end}', ${f.value}, '${unit}', ${currency}, '${f.concept}', ${f.fallback ?? false},
             NULL, '${f.accession}', '${f.filedOn}', 'EDGAR', now(), '${RULES}',
             '${f.change ?? 'ORIGINAL'}')`,
  );
}

function clear() {
  sql('TRUNCATE companies CASCADE');
}

const A23 = '0000320193-23-000106';
const A24 = '0000320193-24-000123';
const FY23 = { year: 2023, start: '2022-09-25', end: '2023-09-30' };
const FY24 = { year: 2024, start: '2023-10-01', end: '2024-09-28' };

function seed() {
  company(APPLE, 320193, 'Apple Inc.', 'AAPL', 'GENERAL');
  filing(A23, APPLE, '2023-11-03');
  filing(A24, APPLE, '2024-11-01');
  // An FY2022 column that only cost of revenue fills: in the past view, other facts' FY2022 cells
  // are "not known" rather than gaps.
  filing('0000320193-22-000108', APPLE, '2022-10-28');
  fact({
    companyId: APPLE,
    key: 'cost_of_revenue',
    year: 2022,
    start: '2021-09-26',
    end: '2022-09-24',
    value: '223546000000',
    concept: 'us-gaap:CostOfGoodsAndServicesSold',
    accession: '0000320193-22-000108',
    filedOn: '2022-10-28',
  });
  const revenue = {
    companyId: APPLE,
    key: 'revenue',
    concept: 'us-gaap:RevenueFromContractWithCustomerExcludingAssessedTax',
  };
  fact({
    ...revenue,
    ...FY23,
    value: '383285000000',
    accession: A23,
    filedOn: '2023-11-03',
  });
  fact({
    ...revenue,
    ...FY24,
    value: '391035000000',
    accession: A24,
    filedOn: '2024-11-01',
  });
  const income = {
    companyId: APPLE,
    key: 'net_income',
    concept: 'us-gaap:NetIncomeLoss',
  };
  fact({
    ...income,
    ...FY23,
    value: '96995000000',
    accession: A23,
    filedOn: '2023-11-03',
  });
  fact({
    ...income,
    ...FY23,
    value: '96900000000',
    accession: A24,
    filedOn: '2024-11-01',
    change: 'RESTATEMENT',
  });
  const shares = {
    companyId: APPLE,
    key: 'diluted_shares',
    unit: 'shares',
    concept: 'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
  };
  fact({
    ...shares,
    ...FY23,
    value: '3850000000',
    accession: A23,
    filedOn: '2023-11-03',
  });
  fact({
    ...shares,
    ...FY23,
    value: '15400000000',
    accession: A24,
    filedOn: '2024-11-01',
    change: 'SPLIT',
  });

  company(JNJ, 200406, 'Johnson & Johnson', 'JNJ', 'GENERAL');
  filing('0000200406-24-000013', JNJ, '2024-02-16');
  fact({
    companyId: JNJ,
    key: 'operating_income',
    year: 2023,
    start: '2023-01-02',
    end: '2023-12-31',
    value: '15062000000',
    concept:
      'us-gaap:IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest',
    fallback: true,
    accession: '0000200406-24-000013',
    filedOn: '2024-02-16',
  });

  company(JPM, 19617, 'JPMorgan Chase & Co.', 'JPM', 'BANK');
  filing('0000019617-24-000225', JPM, '2024-02-16');
  fact({
    companyId: JPM,
    key: 'net_income',
    year: 2023,
    start: '2023-01-01',
    end: '2023-12-31',
    value: '49552000000',
    concept: 'us-gaap:NetIncomeLoss',
    accession: '0000019617-24-000225',
    filedOn: '2024-02-16',
  });
  sql(
    `INSERT INTO fact_gaps (company_id, fact_key, fiscal_year, reason, rules_version)
     VALUES ('${JPM}', 'revenue', 2023, 'NO_MAPPED_LINE', '${RULES}')`,
  );

  company(GONE, 1234567, 'Gone Corp', 'GONE', 'GENERAL', {
    status: 'INACTIVE',
    reason: 'NOT_LISTED',
    since: '2026-11-01',
  });
}

const facts = (page: Page) => page.getByRole('table', { name: 'Annual facts' });
const row = (page: Page, name: string) =>
  facts(page)
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name, exact: true }) });

test.describe('002 US2: Company page', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    clear();
    seed();
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clear();
    }
  });

  test('Apple: header, notice and a value with its provenance', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}`);
    await expect(page).toHaveTitle('Apple Inc. · HL Invest');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Apple Inc.' }),
    ).toBeVisible();
    await expect(page.getByRole('note')).toContainText(
      'Decision support, not financial advice.',
    );
    const revenue = row(page, 'Revenue');
    await expect(revenue).toContainText('391.0 B');
    await revenue
      .getByLabel('Revenue, FY2024 (Oct 2023 – Sep 2024): 391.0 B')
      .click();
    await expect(page.getByText('391,035,000,000 USD')).toBeVisible();
    await expect(page.getByText('SEC EDGAR').first()).toBeVisible();
    await expect(page.getByText(new RegExp(A24)).first()).toBeVisible();
  });

  test('the disclosure opens from the keyboard', async ({ page }) => {
    await page.goto(`/companies/${APPLE}`);
    const cell = row(page, 'Revenue').getByLabel(/^Revenue, FY2024/);
    await cell.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('391,035,000,000 USD')).toBeVisible();
  });

  test('J&J: a fallback value is marked F', async ({ page }) => {
    await page.goto(`/companies/${JNJ}`);
    await expect(
      row(page, 'Operating income (EBIT)').getByLabel(
        /^Fallback line: us-gaap:IncomeLoss/,
      ),
    ).toHaveText('F');
  });

  test('JPMorgan: a gap is labelled, never 0', async ({ page }) => {
    await page.goto(`/companies/${JPM}`);
    const revenue = row(page, 'Revenue');
    await expect(revenue).toContainText('No mapped line');
    await expect(revenue.getByRole('cell')).not.toHaveText(['0']);
  });

  test('a restatement shows R and the earlier value; a split shows S, not R', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}`);
    const income = row(page, 'Net income');
    await expect(income.getByLabel('Restated in a later filing')).toHaveText(
      'R',
    );
    await income.getByLabel(/^Net income, FY2023/).click();
    await expect(
      page.getByRole('region', { name: 'Earlier values' }),
    ).toContainText('96,995,000,000 USD');
    const shares = row(page, 'Diluted weighted-average shares');
    await expect(
      shares.getByLabel('Adjusted for a stock split (×4) in a later filing'),
    ).toHaveText('S');
    await expect(shares.getByLabel('Restated in a later filing')).toHaveCount(
      0,
    );
  });

  test('as known on a past date: the original value, and a note', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}`);
    await page.getByLabel('As known on').fill('2024-06-30');
    await page.getByRole('button', { name: 'Show' }).click();
    await expect(page).toHaveURL(/asOf=2024-06-30/);
    // Two status lines on a past date: the facts note and the price section's trading-date note.
    await expect(
      page.getByRole('status').filter({ hasText: 'Showing what was known' }),
    ).toContainText('Showing what was known on 30 Jun 2024');
    const income = row(page, 'Net income');
    await expect(income).toContainText('97.0 B');
    await expect(income.getByLabel('Restated in a later filing')).toHaveCount(
      0,
    );
    await expect(row(page, 'Revenue')).toContainText(
      'Not known on 30 Jun 2024',
    );
    await page.getByRole('link', { name: 'Today' }).click();
    await expect(page).not.toHaveURL(/asOf/);
    await expect(row(page, 'Net income')).toContainText('96.9 B');
  });

  test('003 US3: NVIDIA-like split puts old share counts on one basis; a past date restores it', async ({
    page,
  }) => {
    company(NVDA, 1045810, 'NVIDIA Corporation', 'NVDA', 'GENERAL');
    sql(
      `INSERT INTO corporate_actions (id, listing_id, kind, effective_date, ratio_numerator,
                                      ratio_denominator, source, retrieved_at)
       SELECT gen_random_uuid(), id, 'SPLIT', '2024-06-10', 10, 1, 'EODHD', now()
       FROM listings WHERE ticker = 'NVDA'`,
    );
    const shares = {
      companyId: NVDA,
      key: 'diluted_shares',
      unit: 'shares',
      concept: 'us-gaap:WeightedAverageNumberOfDilutedSharesOutstanding',
    };
    filing('0001045810-24-000029', NVDA, '2024-02-21');
    filing('0001045810-25-000023', NVDA, '2025-02-26');
    fact({
      ...shares,
      year: 2024,
      start: '2023-01-30',
      end: '2024-01-28',
      value: '2494000000',
      accession: '0001045810-24-000029',
      filedOn: '2024-02-21',
    });
    fact({
      ...shares,
      year: 2025,
      start: '2024-01-29',
      end: '2025-01-26',
      value: '24804000000',
      accession: '0001045810-25-000023',
      filedOn: '2025-02-26',
    });

    await page.goto(`/companies/${NVDA}`);
    const diluted = row(page, 'Diluted weighted-average shares');
    // No ×10 step between FY2024 and FY2025: both on the post-split basis.
    await expect(diluted).toContainText('24.94 B');
    await expect(diluted).toContainText('24.80 B');
    await expect(diluted.getByText('S+')).toHaveCount(1);
    await diluted
      .getByLabel(/^Diluted weighted-average shares, FY2024/)
      .click();
    await expect(page.getByText('2,494,000,000 shares')).toBeVisible();
    await expect(page.getByText('10:1 on 10 Jun 2024')).toBeVisible();

    await page.goto(`/companies/${NVDA}?asOf=2024-03-01`);
    const before = row(page, 'Diluted weighted-average shares');
    await expect(before).toContainText('2.49 B');
    await expect(before.getByText('S+')).toHaveCount(0);
  });

  test('an inactive company shows its banner', async ({ page }) => {
    await page.goto(`/companies/${GONE}`);
    await expect(page.getByRole('status')).toContainText(
      'Inactive since 1 Nov 2026: No longer listed; no longer refreshed.',
    );
  });

  test('an unknown id is the not-found page', async ({ page }) => {
    await page.goto('/companies/00000000-0000-4000-8000-000000000000');
    await expect(
      page.getByRole('heading', { name: 'Company not found' }),
    ).toBeVisible();
    await page.goto('/companies/not-a-uuid');
    await expect(
      page.getByRole('heading', { name: 'Company not found' }),
    ).toBeVisible();
  });
});
