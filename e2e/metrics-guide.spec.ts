import { expect, test } from '@playwright/test';
import { signIn, sql } from './support';

/**
 * 002 US4 against the real stack (US4-AS1…AS4). The guide reads the fact definitions the backend's
 * migrations ship; one company with one fact is written straight into the tables for the links.
 */
const APPLE = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';
const ACCESSION = '0000320193-24-000123';

function seed() {
  sql(
    `WITH c AS (
       INSERT INTO companies (id, cik, name, former_names, country, reporting_standard, sic_code,
                              sic_description, scorecard_model, cyclical, fiscal_year_end,
                              public_float, public_float_as_of, public_float_source, status,
                              size_unknown, below_retain_count, first_seen_at, last_evaluated_at,
                              universe_rules_version, facts_loaded_rules_version, facts_loaded_at)
       VALUES ('${APPLE}', 320193, 'Apple Inc.', '{}', 'US', 'US_GAAP', 3571, 'Electronic Computers',
               'GENERAL', false, '0928', 2628553000000, '2024-03-29', 'EDGAR', 'ACTIVE', false, 0,
               now(), now(), 'universe-rules@e2e', 'fact-rules@1.0.1', now())
       RETURNING id)
     INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order, listed_from)
     SELECT gen_random_uuid(), id, 'XNAS', 'AAPL', 'USD', true, 1, '2026-12-01' FROM c`,
  );
  sql(
    `INSERT INTO filings (accession_number, company_id, form, filed_on, period_end, source)
     VALUES ('${ACCESSION}', '${APPLE}', '10-K', '2024-11-01', '2024-09-28', 'EDGAR')`,
  );
  sql(
    `INSERT INTO financial_facts (id, company_id, fact_key, period_kind, fiscal_year, period_start,
                                  period_end, value, unit, currency, concept, is_fallback,
                                  derived_from, accession_number, filed_on, source, retrieved_at,
                                  rules_version, change_kind)
     VALUES (gen_random_uuid(), '${APPLE}', 'operating_income', 'ANNUAL', 2024, '2023-10-01',
             '2024-09-28', 123216000000, 'USD', 'USD', 'us-gaap:OperatingIncomeLoss', false, NULL,
             '${ACCESSION}', '2024-11-01', 'EDGAR', now(), 'fact-rules@1.0.1', 'ORIGINAL')`,
  );
}

test.describe('002 US4: Metrics guide', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    sql('TRUNCATE companies CASCADE');
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      sql('TRUNCATE companies CASCADE');
    }
  });

  test('groups in docs order, with the reading notes', async ({ page }) => {
    await page.goto('/home');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Metrics guide' })
      .click();
    await expect(page).toHaveTitle(/Metrics guide/);
    await expect(page.getByText(/never as zero/)).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'How to read this',
      'Income statement',
      'Balance sheet',
      'Cash flow',
      'Shares',
      'Bank-specific',
      'REIT-specific',
      'Market',
    ]);
    await expect(
      page.getByRole('article', { name: 'Revenue', exact: true }),
    ).toContainText('What it feeds');
  });

  test('a fact name on the company page opens its guide entry', async ({
    page,
  }) => {
    seed();
    await page.goto(`/companies/${APPLE}`);
    await page.getByRole('link', { name: 'Operating income (EBIT)' }).click();
    await expect(page).toHaveURL(/\/metrics#operating_income$/);
    await expect(
      page.getByRole('article', { name: 'Operating income (EBIT)' }),
    ).toBeInViewport();
  });

  test('the meaning shows on hover and on keyboard focus', async ({ page }) => {
    seed();
    await page.goto(`/companies/${APPLE}`);
    const link = page.getByRole('link', { name: 'Operating income (EBIT)' });
    const tooltip = page.locator('#meaning-operating_income');
    await expect(tooltip).toBeHidden();
    await link.hover();
    await expect(tooltip).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(tooltip).toBeHidden();
    await link.focus();
    await expect(tooltip).toBeVisible();
    await expect(link).toHaveAccessibleDescription(
      (await tooltip.textContent()) ?? '',
    );
  });
});
