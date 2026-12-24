import { expect, test, type Page } from '@playwright/test';
import { clearMarket, marketCompany } from './market-seed';
import { signIn, sql } from './support';

/**
 * 003 US5 against the real stack (T110). Coverage rows, trading days and job runs are written
 * straight into the tables, as prices-daily and fx-daily would, then removed again.
 */
const HALTED = '4e1a2b3c-5d6e-4f70-8a91-b2c3d4e5f601';
const HALTED_LISTING = '4e1a2b3c-5d6e-4f70-8a91-b2c3d4e5f602';
const TICK = '4e1a2b3c-5d6e-4f70-8a91-b2c3d4e5f603';
const TICK_LISTING = '4e1a2b3c-5d6e-4f70-8a91-b2c3d4e5f604';

function coverage(
  listingId: string,
  lastBar: string,
  gapDays: number,
  failedBars: number,
) {
  sql(
    `INSERT INTO price_coverage (listing_id, first_bar_date, last_bar_date, last_valid_bar_date,
                                 years, gap_days, failed_bars, corrections_30d, history_status,
                                 split_mismatch, symbol_pending, computed_at)
     VALUES ('${listingId}', '2007-01-03', '${lastBar}', '${lastBar}', 19.9, ${gapDays},
             ${failedBars}, 0, 'LOADED', false, false, now())`,
  );
}

function seed() {
  // Calendar: 1-18 Dec 2026, weekdays; the latest trading day is 18 Dec.
  sql(
    `INSERT INTO trading_days (market, trade_date, source, retrieved_at)
     SELECT 'US', d::date, 'EODHD', now() FROM generate_series('2026-12-01', '2026-12-18', interval '1 day') d
     WHERE extract(isodow FROM d) < 6 ON CONFLICT DO NOTHING`,
  );
  marketCompany(
    HALTED,
    HALTED_LISTING,
    990001,
    'Halted Industries Inc.',
    'HALT',
  );
  coverage(HALTED_LISTING, '2026-12-04', 10, 0);
  marketCompany(TICK, TICK_LISTING, 990002, 'Bad Tick Corp.', 'TICK');
  coverage(TICK_LISTING, '2026-12-18', 0, 1);
}

function priceRun(detail: 'BUDGET_REACHED' | null, calls: number) {
  sql(
    `INSERT INTO job_runs (id, job_name, status, started_at, finished_at, worker_version,
                           records_fetched, records_rejected, records_written, rule_set_version,
                           outcome_detail, provider_calls)
     VALUES (gen_random_uuid(), 'prices-daily', 'SUCCEEDED', now() - interval '5 minutes',
             now() - interval '1 minute', 'e2e', 0, 0, 0, 'market-rules@1.1.0',
             ${detail ? `'${detail}'` : 'NULL'}, ${calls})`,
  );
}

const priceCoverage = (page: Page) =>
  page.getByRole('region', { name: 'Price coverage' });

test.describe('003 US5: price and FX data health on Data status', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    clearMarket();
    sql("DELETE FROM job_runs WHERE job_name IN ('prices-daily', 'fx-daily')");
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clearMarket();
      sql(
        "DELETE FROM job_runs WHERE job_name IN ('prices-daily', 'fx-daily')",
      );
    }
  });

  test('the two new jobs have panels', async ({ page }) => {
    await page.goto('/data-status');
    await expect(
      page.getByRole('region', { name: 'Prices daily' }),
    ).toBeVisible();
    await expect(page.getByRole('region', { name: 'FX daily' })).toBeVisible();
  });

  test('a run that reached the call budget says it continues next run', async ({
    page,
  }) => {
    priceRun('BUDGET_REACHED', 9700);
    await page.goto('/data-status');
    const panel = page.getByRole('region', { name: 'Prices daily' });
    await expect(panel).toContainText(
      'Stopped at the daily call budget: continues next run',
    );
    await expect(panel).toContainText('9,700');
  });

  test('a stale listing and a failed bar are listed and linked', async ({
    page,
  }) => {
    seed();
    await page.goto('/data-status#price-coverage');
    const section = priceCoverage(page);
    await expect(section).toContainText('18 Dec 2026');

    const stale = section.getByRole('table', { name: 'Listings: Stale' });
    await expect(stale.getByRole('link')).toHaveText([
      'Halted Industries Inc.',
    ]);
    await stale.getByRole('link', { name: 'Halted Industries Inc.' }).click();
    await expect(page).toHaveURL(new RegExp(`/companies/${HALTED}$`));

    await page.goto('/data-status?priceIssue=FAILED_BARS#price-coverage');
    const failed = priceCoverage(page).getByRole('table', {
      name: 'Listings: Failed bars',
    });
    await expect(failed.getByRole('link')).toHaveText(['Bad Tick Corp.']);
    await expect(failed).toContainText('TICK');
  });
});
