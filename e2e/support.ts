import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

/**
 * The dev/test tenant's seeded user. Credentials come from the environment (local .env or CI
 * secrets) and are never committed. Without them the signed-in specs skip.
 */
export function credentials() {
  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;
  test.skip(
    !username || !password,
    'E2E_USERNAME / E2E_PASSWORD are not set (Auth0 test tenant user)',
  );
  return { username: username ?? '', password: password ?? '' };
}

/**
 * Auth0 labels the field "Password *" (required marker), so match the start only. Not
 * /password/i: that would also match the "Show password" switch.
 */
export const PASSWORD_LABEL = /^password\b/i;

/** Completes Auth0 Universal Login (identifier + password) on the current page. */
export async function completeUniversalLogin(page: Page) {
  const { username, password } = credentials();
  await page.waitForURL(/\/u\/login|\/authorize/);
  const identifier = page.getByLabel(/email address|username/i);
  const secret = page.getByLabel(PASSWORD_LABEL);
  // Auth0's page can still be settling when it first shows, and a fill can then land in the wrong
  // field. Fill both, check both, and retry until they hold.
  await expect(async () => {
    await identifier.fill(username);
    await secret.fill(password);
    await expect(identifier).toHaveValue(username, { timeout: 1_000 });
    await expect(secret).toHaveValue(password, { timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}

/** From anywhere: sign in and land on Home with the greeting shown. */
export async function signIn(page: Page) {
  await page.goto('/auth/login');
  await completeUniversalLogin(page);
  await page.waitForURL('**/home');
  await expect(
    page.getByRole('heading', { level: 1, name: /^(Hello, |Welcome)/ }),
  ).toBeVisible();
}

/** hl-invest-backend's checkout, whose compose Postgres holds the job tables. */
const BACKEND_DIR = resolve(process.env.BACKEND_DIR ?? '../hl-invest-backend');

/**
 * Runs SQL in the backend's compose Postgres, as the Data status fixtures need rows the worker
 * would write. Local and CI both run the backend's compose file, so this works the same in both.
 */
export function sql(statement: string): string {
  return execFileSync(
    'docker',
    [
      'compose',
      '--project-directory',
      BACKEND_DIR,
      'exec',
      '-T',
      'postgres',
      'psql',
      '-U',
      'hl_invest',
      '-d',
      'hl_invest',
      '-v',
      'ON_ERROR_STOP=1',
      '-tAc',
      statement,
    ],
    { encoding: 'utf8' },
  );
}
