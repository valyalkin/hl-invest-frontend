import { expect, test, type Page } from '@playwright/test';
import { signIn, sql } from './support';

/**
 * US3 against the real stack. Rows are written straight into job_runs, as the worker would, then
 * removed again; `jobs` is seed data and never touched.
 */
const JOB = 'heartbeat';

function insertRun(values: {
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  startedAgo: string;
  finishedAgo?: string;
  reason?: string;
}) {
  const finished = values.finishedAgo
    ? `now() - interval '${values.finishedAgo}'`
    : 'NULL';
  const reason = values.reason
    ? `'${values.reason.replace(/'/g, "''")}'`
    : 'NULL';
  sql(
    `INSERT INTO job_runs (id, job_name, status, started_at, finished_at, failure_reason, worker_version)
     VALUES (gen_random_uuid(), '${JOB}', '${values.status}', now() - interval '${values.startedAgo}',
             ${finished}, ${reason}, 'e2e')`,
  );
}

const panel = (page: Page) => page.getByRole('region', { name: 'Heartbeat' });

async function open(page: Page) {
  await page.goto('/data-status');
  await expect(panel(page)).toBeVisible();
}

test.describe('US3: Data status', () => {
  test.beforeEach(async ({ page }) => {
    // Signs in first: without credentials the spec skips before touching the database.
    await signIn(page);
    sql('TRUNCATE job_runs');
  });

  test.afterAll(() => {
    if (process.env.E2E_USERNAME) {
      sql('TRUNCATE job_runs');
    }
  });

  test('no runs: "No runs yet"', async ({ page }) => {
    await open(page);
    await expect(panel(page)).toContainText('No runs yet');
  });

  test('a succeeded run: Succeeded, zero counts, a zoned time', async ({
    page,
  }) => {
    insertRun({
      status: 'SUCCEEDED',
      startedAgo: '10 minutes',
      finishedAgo: '9 minutes',
    });
    await open(page);
    await expect(panel(page).getByText('Succeeded')).toBeVisible();
    await expect(panel(page).getByText('Stale')).toHaveCount(0);
    await expect(panel(page).locator('time').first()).toHaveText(
      /[A-Z]{2,5}|GMT|UTC/,
    );
    await expect(panel(page).getByText('Fetched')).toBeVisible();
  });

  test('failed latest after an older success: Failed, the reason and the last success', async ({
    page,
  }) => {
    insertRun({
      status: 'SUCCEEDED',
      startedAgo: '2 hours',
      finishedAgo: '2 hours',
    });
    insertRun({
      status: 'FAILED',
      startedAgo: '5 minutes',
      finishedAgo: '4 minutes',
      reason: 'Heartbeat failed: database unavailable',
    });
    await open(page);
    await expect(panel(page).getByText('Failed')).toBeVisible();
    await expect(
      panel(page).getByText('Heartbeat failed: database unavailable'),
    ).toBeVisible();
    await expect(panel(page)).toContainText('Last successful run:');
  });

  test('running: Running, no finish', async ({ page }) => {
    insertRun({ status: 'RUNNING', startedAgo: '1 minute' });
    await open(page);
    await expect(
      panel(page).getByText('Running', { exact: true }),
    ).toBeVisible();
    await expect(panel(page).getByText('Finished')).toHaveCount(0);
  });

  test('a RUNNING row two hours old shows Timed out', async ({ page }) => {
    insertRun({ status: 'RUNNING', startedAgo: '2 hours' });
    await open(page);
    await expect(panel(page).getByText('Timed out').first()).toBeVisible();
  });

  test('a success three days ago is Stale', async ({ page }) => {
    insertRun({
      status: 'SUCCEEDED',
      startedAgo: '3 days',
      finishedAgo: '3 days',
    });
    await open(page);
    await expect(panel(page).getByText('Stale')).toBeVisible();
    await expect(
      panel(page).getByText('No successful run in the last 48 hours'),
    ).toBeVisible();
  });

  test('25 runs: the 20 newest, newest first, within 2 s', async ({ page }) => {
    for (let i = 25; i >= 1; i--) {
      insertRun({
        status: 'SUCCEEDED',
        startedAgo: `${i} hours`,
        finishedAgo: `${i} hours`,
      });
    }
    const started = Date.now();
    await open(page);
    const rows = page
      .getByRole('table', { name: /Recent runs/ })
      .getByRole('row');
    await expect(rows).toHaveCount(21);
    // SC-007, loose.
    expect(Date.now() - started).toBeLessThan(2_000);

    const times = await rows
      .locator('td:first-child time')
      .evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute('datetime') ?? ''),
      );
    expect([...times].sort().reverse()).toEqual(times);
  });
});
