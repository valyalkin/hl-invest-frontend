import { expect, test } from '@playwright/test';
import { completeUniversalLogin, signIn } from './support';

test.describe('US2: protected pages need a session (SC-003)', () => {
  for (const [path, returnTo] of [
    ['/home?x=1', '%2Fhome%3Fx%3D1'],
    ['/data-status', '%2Fdata-status'],
    ['/companies', '%2Fcompanies'],
    ['/metrics', '%2Fmetrics'],
  ] as const) {
    test(`signed out, ${path} answers 302 to login with no content`, async ({
      request,
    }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(302);
      expect(response.headers()['location']).toBe(
        `/auth/login?returnTo=${returnTo}`,
      );
      // Next writes the target URL as a plain-text body; what matters is that no page content
      // (no HTML, no profile, no job data) is sent.
      expect(await response.text()).not.toMatch(
        /<html|Hello|Heartbeat|Data status/i,
      );
    });
  }

  test('after signing in, the user is back on the page they asked for', async ({
    page,
  }) => {
    await page.goto('/data-status');
    await completeUniversalLogin(page);
    await page.waitForURL('**/data-status');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Data status' }),
    ).toBeVisible();
  });

  test('a tampered session cookie is treated as no session', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: '__session', value: 'tampered', url: baseURL ?? '' },
    ]);
    const response = await page.request.get(`${baseURL}/home`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(302);
  });

  test('an absolute returnTo is ignored and the user lands on Home', async ({
    page,
  }) => {
    await page.goto('/auth/login?returnTo=https://example.com/');
    await completeUniversalLogin(page);
    await page.waitForURL('**/home');
  });

  test('both protected pages are noindex', async ({ page }) => {
    await signIn(page);
    for (const path of ['/home', '/data-status']) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/,
      );
    }
  });
});
