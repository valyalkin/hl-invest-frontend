import { expect, test } from '@playwright/test';
import { signIn, sql } from './support';
import { clearMarket, marketCompany, measure } from './market-seed';

/**
 * 003 US2 against the real stack (Constitution VI, analysis G4): Alphabet's share classes, which
 * one is primary and why, and the primary history named by exchange and ticker.
 */
const ALPHABET = '3c2b1a09-8f7e-4d6c-9b5a-4e3d2c1b0a99';
const GOOGL = '1e2f3a4b-5c6d-4e7f-8091-a2b3c4d5e6f7';
const GOOG = '2f3a4b5c-6d7e-4f80-91a2-b3c4d5e6f708';

function seed() {
  marketCompany(ALPHABET, GOOGL, 1652044, 'Alphabet Inc.', 'GOOGL');
  sql(
    `UPDATE listings SET primary_reason = 'MOST_TRADED', share_class_label = 'Class A'
       WHERE id = '${GOOGL}';
     INSERT INTO listings (id, company_id, exchange_mic, ticker, currency, is_primary, sec_order,
                           listed_from, security_type, share_class_label, provider_symbol,
                           history_loaded_at, primary_reason)
     VALUES ('${GOOG}', '${ALPHABET}', 'XNAS', 'GOOG', 'USD', false, 2, '2014-04-03',
             'COMMON_STOCK', 'Class C', 'GOOG.US', now(), 'SEC_FIRST_LISTED');
     INSERT INTO listing_primary_changes (id, company_id, changed_on, previous_listing_id,
                                          new_listing_id, previous_adtv_usd, new_adtv_usd,
                                          rules_version)
     VALUES (gen_random_uuid(), '${ALPHABET}', '2026-12-14', '${GOOG}', '${GOOGL}',
             2800000000, 3100000000, 'universe-rules@2.0.0')`,
  );
  measure(
    {
      companyId: ALPHABET,
      listingId: GOOGL,
      day: '2026-12-18',
      close: '172.50',
      high: '190.00',
      highDay: '2026-11-02',
      drawdown: '-0.092105',
      marketCap: '2100000000000',
    },
    true,
  );
  measure({
    companyId: ALPHABET,
    listingId: GOOG,
    day: '2026-12-18',
    close: '174.10',
    high: '191.00',
    highDay: '2026-11-02',
    drawdown: '-0.088482',
    marketCap: '2100000000000',
    companyRow: false,
  });
}

test.describe('003 US2: share classes on the company page', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    clearMarket();
    seed();
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clearMarket();
    }
  });

  test('both classes, the primary and why, and the primary history', async ({
    page,
  }) => {
    await page.goto(`/companies/${ALPHABET}`);
    const panel = page.getByRole('region', { name: 'Share classes' });
    const table = panel.getByRole('table', { name: 'Share classes' });
    const googl = table.getByRole('row', { name: /Class A/ });
    await expect(googl).toContainText('GOOGL');
    await expect(googl).toContainText('Nasdaq');
    await expect(googl).toContainText('US$172.50');
    await expect(googl).toContainText('Primary');
    await expect(googl).toContainText('most traded');
    const goog = table.getByRole('row', { name: /Class C/ });
    await expect(goog).toContainText('GOOG');
    await expect(goog).toContainText('US$174.10');
    await expect(goog).not.toContainText('Primary');
    await expect(panel.getByRole('listitem')).toHaveText(
      /14 Dec 2026: GOOG Nasdaq → GOOGL Nasdaq/,
    );
  });
});
