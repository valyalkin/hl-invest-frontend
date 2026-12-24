import { expect, test, type Page } from '@playwright/test';
import { signIn, sql } from './support';
import { bars, clearMarket, marketCompany, measure } from './market-seed';

/**
 * 003 US4 against the real stack: choosing CAD adds converted amounts to the company header and
 * the Companies list; the facts table and the chart are unchanged; USD removes them again.
 */
const COMPANY = '44444444-0000-4000-8000-000000000004';
const LISTING = 'aaaaaaaa-0000-4000-8000-000000000004';
const DAY = '2026-12-18';

function seed() {
  marketCompany(COMPANY, LISTING, 9_200_000, 'Echo Corp', 'ECHO');
  bars(LISTING, { '2026-12-16': '98', '2026-12-17': '99', [DAY]: '100' });
  measure(
    {
      companyId: COMPANY,
      listingId: LISTING,
      day: DAY,
      close: '100',
      high: '120',
      highDay: '2026-06-01',
      drawdown: '-0.166667',
      marketCap: '100000000000',
    },
    true,
  );
  sql(
    `INSERT INTO fx_rates (base, quote, rate_date, rate, source, retrieved_at) VALUES
       ('EUR', 'USD', '${DAY}', 1.1836, 'ECB', now()),
       ('EUR', 'CAD', '${DAY}', 1.6243, 'ECB', now())`,
  );
}

async function choose(page: Page, label: string) {
  await page.goto('/settings');
  await page.getByRole('radio', { name: label }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toContainText('Saved');
}

test.describe('003 US4: amounts in my base currency', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
    clearMarket();
    sql('TRUNCATE fx_rates');
    seed();
  });

  test.afterEach(async ({ page }) => {
    await choose(page, 'US dollar (USD)');
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clearMarket();
      sql('TRUNCATE fx_rates');
    }
  });

  test('CAD adds conversions to the header and the list; USD removes them', async ({
    page,
  }) => {
    await choose(page, 'Canadian dollar (CAD)');

    await page.goto('/companies');
    const row = page.getByRole('row').filter({ hasText: 'Echo Corp' });
    await expect(row.getByRole('button', { name: 'CAD 137.23' })).toBeVisible();
    await expect(
      row.getByRole('button', { name: 'CAD 137.2 B' }),
    ).toBeVisible();

    await page.goto(`/companies/${COMPANY}`);
    const close = page.getByRole('button', { name: 'CAD 137.23' });
    await expect(close).toBeVisible();
    await close.focus();
    await expect(
      page.getByRole('tooltip').filter({ hasText: '@ 1.372339' }),
    ).toContainText('18 Dec 2026 (ECB)');
    // The chart stays in USD (the seeded company has no facts table; its USD-only rendering is
    // covered by the facts-table unit tests).
    const chart = page.getByRole('img', { name: /ECHO daily closes/ });
    await expect(chart).toBeVisible();
    await expect(chart).not.toContainText('CAD');

    await choose(page, 'US dollar (USD)');
    await page.goto('/companies');
    await expect(page.getByText(/^CAD /)).toHaveCount(0);
  });
});
