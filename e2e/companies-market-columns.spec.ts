import { expect, test, type Page } from '@playwright/test';
import { signIn } from './support';
import { clearMarket, marketCompany, measure } from './market-seed';

/** 003 US1 against the real stack: the Companies list's market columns and sorts. */
const DAY = '2026-12-21';
const COMPANIES = [
  ['11111111-0000-4000-8000-000000000001', 'Alpha Corp', 'ALPH', '-0.500000'],
  ['22222222-0000-4000-8000-000000000002', 'Bravo Corp', 'BRAV', '-0.100000'],
  ['33333333-0000-4000-8000-000000000003', 'Delta Corp', 'DELT', '-0.300000'],
] as const;

function seed() {
  COMPANIES.forEach(([id, name, ticker, drawdown], i) => {
    const listing = id.replace(/^.{8}/, 'aaaaaaaa');
    marketCompany(id, listing, 9_100_000 + i, name, ticker);
    measure(
      {
        companyId: id,
        listingId: listing,
        day: DAY,
        close: '10',
        high: '20',
        highDay: '2026-06-01',
        drawdown,
        marketCap: String((i + 1) * 100_000_000_000),
      },
      true,
    );
  });
}

/** Waits for the rows (the list streams in) and checks their order. */
const expectNames = (page: Page, names: string[]) =>
  expect(page.getByRole('rowheader')).toHaveText(names);

test.describe('003 US1: market columns on the Companies list', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
    clearMarket();
    seed();
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      clearMarket();
    }
  });

  test('the default order is by name, never by drawdown', async ({ page }) => {
    await page.goto('/companies');
    await expect(page.getByLabel('Sort')).toHaveValue('name,asc');
    await expectNames(page, ['Alpha Corp', 'Bravo Corp', 'Delta Corp']);
    await expect(
      page.getByRole('columnheader', { name: 'Drawdown' }),
    ).toBeVisible();
  });

  test('sorting by drawdown reorders and is kept in the URL', async ({
    page,
  }) => {
    await page.goto('/companies');
    await page.getByLabel('Sort').selectOption('drawdown,asc');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/sort=drawdown%2Casc|sort=drawdown,asc/);
    await expectNames(page, ['Alpha Corp', 'Delta Corp', 'Bravo Corp']);
    await page.reload();
    await expect(page.getByLabel('Sort')).toHaveValue('drawdown,asc');
  });
});
