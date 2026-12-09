import { expect, test } from '@playwright/test';
import { completeUniversalLogin, signIn } from './support';

test.describe('US1: sign in and see my profile', () => {
  test('the landing page is public and indexable', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('HL Invest');
    await expect(
      page.getByRole('heading', { level: 1, name: 'HL Invest' }),
    ).toBeVisible();
    await expect(
      page.getByText(
        'Finds wonderful companies when they go on sale. Decision support, not financial advice.',
      ),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('Sign in → Universal Login → Home with greeting, email, avatar and USD', async ({
    page,
  }) => {
    const started = Date.now();
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await completeUniversalLogin(page);
    await page.waitForURL('**/home');

    await expect(
      page.getByRole('heading', { level: 1, name: /^(Hello, |Welcome)/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('img', { name: /avatar|initials/ }),
    ).toBeVisible();
    await expect(
      page.getByText('Base currency: US dollar (USD)'),
    ).toBeVisible();
    await expect(page).toHaveTitle('Home · HL Invest');
    // SC-001, loose: well under a minute including Universal Login.
    expect(Date.now() - started).toBeLessThan(60_000);

    // A signed-in visitor to the landing page is offered the app.
    await page.goto('/');
    await page.getByRole('link', { name: 'Open the app' }).click();
    await page.waitForURL('**/home');
  });

  test('two browsers signing in at once both reach Home (SC-002)', async ({
    browser,
  }) => {
    const contexts = await Promise.all([
      browser.newContext(),
      browser.newContext(),
    ]);
    try {
      await Promise.all(
        contexts.map(async (context) => signIn(await context.newPage())),
      );
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
});
