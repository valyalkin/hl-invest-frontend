import { expect, test } from '@playwright/test';
import { signIn } from './support';

test.describe('US5: unknown addresses', () => {
  test('signed out, /nope is a 404 page with a working link home', async ({
    page,
  }) => {
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    await expect(page).toHaveTitle('Not found · HL Invest');
    await page.getByRole('link', { name: 'Back to HL Invest' }).click();
    await page.waitForURL((url) => url.pathname === '/');
  });

  test('signed in, /nope is the same 404 page', async ({ page }) => {
    await signIn(page);
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
  });
});
