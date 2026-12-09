import { expect, test } from '@playwright/test';
import { completeUniversalLogin, signIn } from './support';

/**
 * SC-008. The backend-down case needs a second web server whose API_BASE_URL points at a closed
 * port (README "End-to-end tests"); its origin goes in E2E_DOWN_BASE_URL and must also be an
 * allowed callback URL in the test tenant. Without it that case skips.
 */
test.describe('US5: failures end in a friendly page or a sign-in redirect', () => {
  test('an Auth0 error on the callback lands on the landing notice', async ({
    page,
  }) => {
    const response = await page.goto(
      '/auth/callback?error=access_denied&error_description=User%20cancelled&state=unknown',
    );
    expect(response?.status()).toBeLessThan(500);
    await page.waitForURL((url) => url.searchParams.get('signin') === 'failed');
    await expect(page.getByRole('status')).toHaveText(
      'Sign-in did not complete. You can try again.',
    );
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test('an expired session sends the user to sign in and back', async ({
    page,
    context,
  }) => {
    await signIn(page);
    await context.clearCookies();
    await page.goto('/data-status');
    await completeUniversalLogin(page);
    await page.waitForURL('**/data-status');
  });
});

test.describe('US5: the backend is down', () => {
  test.skip(
    !process.env.E2E_DOWN_BASE_URL,
    'E2E_DOWN_BASE_URL is not set (second web server pointed at a closed API port)',
  );

  for (const path of ['/home', '/data-status']) {
    test(`${path} shows Something went wrong, no internals`, async ({
      page,
    }) => {
      const base = process.env.E2E_DOWN_BASE_URL ?? '';
      await page.goto(`${base}/auth/login?returnTo=${path}`);
      await completeUniversalLogin(page);
      await page.waitForURL(`**${path}`);

      await expect(
        page.getByRole('heading', { name: 'Something went wrong' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Try again' }),
      ).toBeVisible();
      await expect(page.locator('body')).not.toContainText(
        /ECONNREFUSED|500|stack|at /,
      );
    });
  }
});
