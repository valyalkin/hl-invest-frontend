import { expect, test, type Page } from '@playwright/test';
import { signIn, sql } from './support';

/**
 * 002 US3 against the real stack (US3-AS1…AS5). Companies, coverage rows and gaps are written
 * straight into the tables, as the worker's jobs would, then removed again.
 */
const APPLE = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';
const JPM = '8d3b2e74-9f2a-4b6c-8e77-4b4cac3f5a32';
const BRK = 'af5d4096-1b4c-4d8e-8f99-6d6ece5b7c54';
const RULES = 'fact-rules@1.0.1';

function company(
  id: string,
  cik: number,
  name: string,
  ticker: string,
  scorecard: string,
  sizeUnknown = false,
) {
  sql(
    `WITH c AS (
       INSERT INTO companies (id, cik, name, former_names, country, reporting_standard, sic_code,
                              sic_description, scorecard_model, cyclical, fiscal_year_end,
                              public_float, public_float_as_of, public_float_source, status,
                              size_unknown, below_retain_count, first_seen_at, last_evaluated_at,
                              universe_rules_version, facts_loaded_rules_version, facts_loaded_at)
       VALUES ('${id}', ${cik}, '${name}', '{}', 'US', 'US_GAAP', 6021, 'Banks',
               '${scorecard}', false, '1231', ${sizeUnknown ? 'NULL' : '2628553000000'},
               ${sizeUnknown ? 'NULL' : "'2024-06-28'"}, ${sizeUnknown ? 'NULL' : "'EDGAR'"},
               'ACTIVE', ${sizeUnknown}, 0, now(), now(), 'universe-rules@e2e', '${RULES}', now())
       RETURNING id)
     INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order, listed_from)
     SELECT gen_random_uuid(), id, 'XNYS', '${ticker}', 'USD', true, 1, '2026-12-01' FROM c`,
  );
}

function coverage(
  id: string,
  minYears: number,
  gaps: number,
  staleAfter: string,
) {
  sql(
    `INSERT INTO company_coverage (company_id, core_years, min_core_years, gaps_not_reported,
                                   gaps_no_mapped_line, gaps_failed_check, first_fiscal_year,
                                   last_fiscal_year, last_fiscal_year_end, last_annual_filed_on,
                                   fundamentals_stale_after, rules_version, computed_at)
     VALUES ('${id}', jsonb_build_object('revenue', ${minYears}), ${minYears}, ${gaps}, 0, 0,
             2025 - ${minYears}, 2024, '2024-12-31', '2025-02-14', '${staleAfter}', '${RULES}', now())`,
  );
}

function seed() {
  company(APPLE, 320193, 'Apple Inc.', 'AAPL', 'GENERAL');
  coverage(APPLE, 18, 0, '2099-12-31');
  company(JPM, 19617, 'JPMorgan Chase & Co.', 'JPM', 'BANK');
  coverage(JPM, 7, 1, '2026-03-31');
  sql(
    `INSERT INTO fact_gaps (company_id, fact_key, fiscal_year, reason, rules_version)
     VALUES ('${JPM}', 'net_interest_income', 2024, 'NOT_REPORTED', '${RULES}')`,
  );
  company(BRK, 1067983, 'Berkshire Hathaway Inc.', 'BRK-B', 'INSURANCE', true);
  coverage(BRK, 12, 0, '2099-12-31');
}

const coverageSection = (page: Page) =>
  page.getByRole('region', { name: 'Coverage', exact: true });

test.describe('002 US3: coverage on Data status', () => {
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

  test('three job panels and an empty coverage before the first load', async ({
    page,
  }) => {
    await page.goto('/data-status');
    for (const name of [
      'Heartbeat',
      'Universe refresh',
      'Fundamentals refresh',
    ]) {
      await expect(page.getByRole('region', { name })).toBeVisible();
    }
    await expect(coverageSection(page)).toContainText('No data loaded yet');
  });

  test('counts and the most missing facts', async ({ page }) => {
    seed();
    await page.goto('/data-status');
    const section = coverageSection(page);
    await expect(section.getByRole('term')).toHaveText([
      'Active companies',
      'With 10+ years of core facts',
      'Stale',
      'Size unknown',
    ]);
    await expect(section.getByRole('definition')).toHaveText([
      '3',
      '2',
      '1',
      '1',
    ]);
    const missing = section.getByRole('table', { name: 'Most missing facts' });
    await expect(
      missing.getByRole('link', { name: 'Net interest income' }),
    ).toHaveAttribute('href', '/metrics#net_interest_income');
  });

  test('each issue tab lists its companies and links to them', async ({
    page,
  }) => {
    seed();
    const expected: [string, string][] = [
      ['Under 10 years', 'JPMorgan Chase & Co.'],
      ['With gaps', 'JPMorgan Chase & Co.'],
      ['Stale', 'JPMorgan Chase & Co.'],
      ['Size unknown', 'Berkshire Hathaway Inc.'],
    ];
    await page.goto('/data-status');
    const section = coverageSection(page);
    const tabs = section.getByRole('navigation', { name: 'Coverage issues' });
    for (const [tab, name] of expected) {
      await tabs.getByRole('link', { name: tab }).click();
      await expect(tabs.getByRole('link', { name: tab })).toHaveAttribute(
        'aria-current',
        'page',
      );
      const rows = section.getByRole('table').last().getByRole('row');
      await expect(rows).toHaveCount(2);
      await expect(rows.nth(1)).toContainText(name);
    }
    await section
      .getByRole('link', { name: 'Berkshire Hathaway Inc.' })
      .click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Berkshire Hathaway Inc.' }),
    ).toBeVisible();
  });
});

test.describe('003 US2: universe review on Data status', () => {
  const RUN = '7e6d5c4b-3a29-4180-9f7e-6d5c4b3a2918';

  test.beforeEach(async ({ page }) => {
    await signIn(page);
    sql(
      `DELETE FROM universe_run_changes; DELETE FROM job_runs WHERE id = '${RUN}';
       INSERT INTO job_runs (id, job_name, status, started_at, finished_at, worker_version,
                             rule_set_version)
       VALUES ('${RUN}', 'universe-refresh', 'SUCCEEDED', now() - interval '1 minute', now(),
               'e2e', 'universe-rules@2.0.0');
       INSERT INTO universe_run_changes (id, job_run_id, cik, company_id, name, kind, rule,
                                         measured_value, threshold)
       VALUES (gen_random_uuid(), '${RUN}', 1742924, NULL, 'The Real Brokerage Inc.',
               'NOT_ADMITTED', 'LIQUIDITY', 8412345.50, 10000000)`,
    );
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      sql(
        `DELETE FROM universe_run_changes; DELETE FROM job_runs WHERE id = '${RUN}'`,
      );
    }
  });

  test('the thin stock is listed as not admitted, as plain text', async ({
    page,
  }) => {
    await page.goto('/data-status?changeKind=NOT_ADMITTED#universe-review');
    const section = page.getByRole('region', { name: 'Universe review' });
    const table = section.getByRole('table', { name: 'Not admitted' });
    const row = table.getByRole('row', { name: /The Real Brokerage/ });
    await expect(row).toContainText('Typical daily traded value');
    await expect(row).toContainText('US$8.4 M vs US$10.0 M');
    await expect(row.getByRole('link')).toHaveCount(0);
  });
});
