import { expect, test } from '@playwright/test';
import { signIn } from './support';
import {
  bars,
  clearMarket,
  marketCompany,
  measure,
  split,
} from './market-seed';

/** 003 US1 against the real stack: Apple's price section and chart around its 2020 4:1 split. */
const APPLE = '6b1f0c52-7d0e-4f4a-9c55-2f2a8a1d3e10';
const AAPL = '0d3f1e2a-5b6c-4d7e-8f90-1a2b3c4d5e6f';

function seed() {
  marketCompany(APPLE, AAPL, 320193, 'Apple Inc.', 'AAPL');
  bars(AAPL, {
    '2020-03-20': '229.24',
    '2020-03-23': '224.37',
    '2020-08-28': '499.23',
    '2020-08-31': '129.04',
    '2020-12-28': '136.69',
    '2020-12-31': '132.69',
    '2026-12-21': '210.54',
  });
  split(AAPL, '2020-08-31', 4, 1);
  measure({
    companyId: APPLE,
    listingId: AAPL,
    day: '2020-03-23',
    close: '224.37',
    high: '327.20',
    highDay: '2020-02-12',
    drawdown: '-0.314272',
    marketCap: '980000000000',
  });
  measure(
    {
      companyId: APPLE,
      listingId: AAPL,
      day: '2026-12-21',
      close: '210.54',
      high: '310.27',
      highDay: '2026-02-10',
      drawdown: '-0.321456',
      marketCap: '3058800000000',
    },
    true,
  );
}

test.describe('003 US1: prices on the company page', () => {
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

  test('the drawdown has its note and the chart a split marker', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}?range=MAX`);
    const section = page.getByRole('region', { name: 'Price' });
    await expect(section.getByRole('button', { name: '−32.1%' })).toBeVisible();
    await expect(
      section.getByText('A fall in price says nothing about value on its own'),
    ).toBeVisible();
    await expect(section.getByText('4:1 split')).toBeVisible();
    await expect(
      page.getByRole('img', { name: 'AAPL daily closes, MAX, adjusted' }),
    ).toBeVisible();
  });

  test('switches between adjusted and as traded, keeping the range', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}?range=MAX`);
    await page
      .getByRole('navigation', { name: 'Price basis' })
      .getByRole('link', { name: 'As traded' })
      .click();
    await expect(page).toHaveURL(/range=MAX/);
    await expect(page).toHaveURL(/basis=AS_TRADED/);
    await expect(
      page.getByText(/As traded: prices step at each split/),
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: 'AAPL daily closes, MAX, as traded' }),
    ).toBeVisible();
  });

  test('as known on 2020-03-23 the chart ends there and says prices are by trading date', async ({
    page,
  }) => {
    await page.goto(`/companies/${APPLE}?asOf=2020-03-23&range=1Y`);
    const section = page.getByRole('region', { name: 'Price' });
    await expect(
      section.getByText(
        'Prices by trading date; may include later provider corrections',
      ),
    ).toBeVisible();
    // The close also appears in its hidden tooltip; the visible one is the first.
    await expect(section.getByText('US$224.37').first()).toBeVisible();
    await expect(section.getByRole('row', { name: /Last/ })).toContainText(
      '23 Mar 2020',
    );
  });
});
