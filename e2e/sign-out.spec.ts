import { expect, test } from '@playwright/test';
import { PASSWORD_LABEL, signIn } from './support';

test.describe('US4: sign out', () => {
  test('Sign out from Data status ends the session everywhere', async ({
    page,
  }) => {
    await signIn(page);
    const response = await page.goto('/data-status');
    expect(response?.headers()['cache-control']).toBe(
      'private, no-cache, no-store',
    );

    await page.getByRole('link', { name: 'Sign out' }).click();
    await page.waitForURL((url) => url.pathname === '/');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

    await page.goBack();
    await expect(
      page.getByRole('heading', { name: 'Data status' }),
    ).toHaveCount(0);

    await page.goto('/home');
    await page.waitForURL(/\/u\/login|\/authorize/);
    // The Auth0 session ended too: the credentials form shows, no silent sign-in.
    await expect(page.getByLabel(PASSWORD_LABEL)).toBeVisible();
  });
});
