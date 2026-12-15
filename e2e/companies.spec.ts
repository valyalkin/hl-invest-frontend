import { expect, test, type Page } from '@playwright/test';
import { signIn, sql } from './support';

/**
 * 002 US1 against the real stack. Companies and listings are written straight into the tables, as
 * the universe-refresh job would, then removed again. Alphabet is one company with one listing,
 * GOOGL (research R-106: the first NYSE/Nasdaq ticker).
 */
type Seed = {
  cik: number;
  name: string;
  ticker: string;
  mic: 'XNYS' | 'XNAS';
  scorecard: 'GENERAL' | 'BANK' | 'INSURANCE' | 'REIT';
  float: string;
};

const SEEDS: Seed[] = [
  {
    cik: 1652044,
    name: 'Alphabet Inc.',
    ticker: 'GOOGL',
    mic: 'XNAS',
    scorecard: 'GENERAL',
    float: '1800000000000',
  },
  {
    cik: 19617,
    name: 'JPMorgan Chase & Co.',
    ticker: 'JPM',
    mic: 'XNYS',
    scorecard: 'BANK',
    float: '560000000000',
  },
  {
    cik: 320193,
    name: 'Apple Inc.',
    ticker: 'AAPL',
    mic: 'XNAS',
    scorecard: 'GENERAL',
    float: '2628553000000',
  },
];

function clear() {
  sql(
    "DELETE FROM job_runs WHERE job_name = 'universe-refresh'; TRUNCATE companies CASCADE",
  );
}

function seedCompanies() {
  for (const seed of SEEDS) {
    sql(
      `WITH c AS (
         INSERT INTO companies (id, cik, name, country, reporting_standard, scorecard_model, cyclical,
                                public_float, public_float_as_of, public_float_source, status,
                                first_seen_at, last_evaluated_at, universe_rules_version)
         VALUES (gen_random_uuid(), ${seed.cik}, '${seed.name}', 'US', 'US_GAAP', '${seed.scorecard}',
                 false, ${seed.float}, '2025-06-30', 'EDGAR', 'ACTIVE', now(), now(), 'universe-rules@e2e')
         RETURNING id)
       INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order, listed_from)
       SELECT gen_random_uuid(), id, '${seed.mic}', '${seed.ticker}', 'USD', true, 1, '2026-12-01' FROM c`,
    );
  }
}

const table = (page: Page) => page.getByRole('table', { name: 'Companies' });
const notice = (page: Page) => page.getByRole('note');

test.describe('002 US1: Companies', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    clear();
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clear();
    }
  });

  test('the list renders with the notice, in name order', async ({ page }) => {
    seedCompanies();
    await page.goto('/companies');
    await expect(notice(page)).toContainText(
      'Decision support, not financial advice.',
    );
    const names = table(page).getByRole('rowheader');
    await expect(names).toHaveText([
      'Alphabet Inc.',
      'Apple Inc.',
      'JPMorgan Chase & Co.',
    ]);
  });

  test('"googl" finds Alphabet once, as GOOGL', async ({ page }) => {
    seedCompanies();
    await page.goto('/companies');
    await page.getByLabel('Search').fill('googl');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/q=googl/);
    const rows = table(page).getByRole('rowheader');
    await expect(rows).toHaveText(['Alphabet Inc.']);
    await expect(table(page)).toContainText('GOOGL Nasdaq');
  });

  test('a scorecard filter is in the URL and survives a reload', async ({
    page,
  }) => {
    seedCompanies();
    await page.goto('/companies');
    await page.getByLabel('Scorecard').selectOption('BANK');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/scorecardModel=BANK/);
    await expect(table(page).getByRole('rowheader')).toHaveText([
      'JPMorgan Chase & Co.',
    ]);
    await page.reload();
    await expect(page.getByLabel('Scorecard')).toHaveValue('BANK');
    await expect(table(page).getByRole('rowheader')).toHaveText([
      'JPMorgan Chase & Co.',
    ]);
  });

  test('before the universe job has ever succeeded: "No companies loaded yet"', async ({
    page,
  }) => {
    await page.goto('/companies');
    await expect(page.getByText(/No companies loaded yet/)).toBeVisible();
    await page
      .getByRole('link', { name: 'Data status', exact: true })
      .last()
      .click();
    await expect(page).toHaveURL(/\/data-status$/);
  });

  test('a filter with no result: "No companies match"', async ({ page }) => {
    seedCompanies();
    await page.goto('/companies?q=zzzz');
    await expect(page.getByText('No companies match.')).toBeVisible();
  });
});
