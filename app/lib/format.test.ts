import { describe, expect, it } from 'vitest';
import {
  formatMoneyPrice,
  formatPrice,
  formatRatioPercent,
  currencyLabel,
  durationHours,
  formatCompact,
  formatDate,
  formatDuration,
  formatMoneyCompact,
  inactiveReasonLabel,
  scorecardLabel,
  greeting,
  initials,
  jobDisplayState,
  staleMessage,
} from '@/app/lib/format';
import { failedRun, job, run, runningRun, timedOutRun } from '@/mocks/fixtures';

describe('greeting and initials (data-model.md "UI fallbacks")', () => {
  it.each([
    [
      { displayName: 'Alex Example', email: 'alex@example.com' },
      'Hello, Alex Example',
      'AE',
    ],
    [{ displayName: 'Cher', email: null }, 'Hello, Cher', 'C'],
    [
      { displayName: 'Ana Maria de Souza', email: null },
      'Hello, Ana Maria de Souza',
      'AS',
    ],
    [
      { displayName: null, email: 'alex@example.com' },
      'Hello, alex@example.com',
      'A',
    ],
    [
      { displayName: '  ', email: 'bo@example.com' },
      'Hello, bo@example.com',
      'B',
    ],
    [{ displayName: null, email: null }, 'Welcome', null],
  ])('%j → %s / %s', (profile, hello, letters) => {
    expect(greeting(profile)).toBe(hello);
    expect(initials(profile)).toBe(letters);
  });
});

describe('currencyLabel', () => {
  it('names both supported currencies', () => {
    expect(currencyLabel('USD')).toBe('US dollar (USD)');
    expect(currencyLabel('CAD')).toBe('Canadian dollar (CAD)');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 ms'],
    [812, '812 ms'],
    [4000, '4 s'],
    [59_400, '59 s'],
    [72_000, '1 min 12 s'],
    [120_000, '2 min'],
    [7_500_000, '2 h 5 min'],
    [3_600_000, '1 h'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});

describe('staleMessage', () => {
  it.each([
    ['PT48H', 'No successful run in the last 48 hours'],
    ['P2D', 'No successful run in the last 48 hours'],
    ['PT1H', 'No successful run in the last 1 hour'],
    ['P1DT12H', 'No successful run in the last 36 hours'],
    ['garbage', 'No recent successful run'],
    ['PT', 'No recent successful run'],
  ])('%s → %s', (iso, text) => {
    expect(staleMessage(iso)).toBe(text);
  });

  it('reads minutes and seconds', () => {
    expect(durationHours('PT90M')).toBe(2);
    expect(durationHours('PT3600S')).toBe(1);
  });
});

describe('jobDisplayState (contracts/web-routes.md "Data status: display rules")', () => {
  it('no runs, not stale: "No runs yet", nothing else', () => {
    expect(
      jobDisplayState(job({ latestRun: null, lastSuccessfulRun: null })),
    ).toEqual({
      badge: null,
      noRuns: true,
      stale: false,
      showFinish: false,
      failureReason: null,
      showLastSuccess: false,
    });
  });

  it('no runs and stale: "No runs yet" plus Stale', () => {
    const state = jobDisplayState(
      job({ latestRun: null, lastSuccessfulRun: null, stale: true }),
    );
    expect(state.noRuns).toBe(true);
    expect(state.stale).toBe(true);
  });

  it('running: Running, no finish', () => {
    expect(jobDisplayState(job({ latestRun: runningRun }))).toMatchObject({
      badge: 'Running',
      showFinish: false,
      failureReason: null,
      showLastSuccess: true,
    });
  });

  it('succeeded: Succeeded with finish, no separate last success', () => {
    expect(jobDisplayState(job())).toMatchObject({
      badge: 'Succeeded',
      showFinish: true,
      failureReason: null,
      showLastSuccess: false,
      stale: false,
    });
  });

  it('failed: Failed with its reason, last success still shown', () => {
    expect(jobDisplayState(job({ latestRun: failedRun }))).toMatchObject({
      badge: 'Failed',
      showFinish: true,
      failureReason: 'Heartbeat failed: database unavailable',
      showLastSuccess: true,
    });
  });

  it('timed out: Timed out, always the reason "Timed out", no finish', () => {
    expect(
      jobDisplayState(
        job({ latestRun: { ...timedOutRun, failureReason: null } }),
      ),
    ).toMatchObject({
      badge: 'Timed out',
      showFinish: false,
      failureReason: 'Timed out',
    });
  });

  it('a failure without a reason still says Failed', () => {
    expect(
      jobDisplayState(
        job({ latestRun: run({ status: 'FAILED', failureReason: null }) }),
      ).failureReason,
    ).toBe('Failed');
  });

  it('stale success: Succeeded and Stale', () => {
    expect(jobDisplayState(job({ stale: true }))).toMatchObject({
      badge: 'Succeeded',
      stale: true,
    });
  });
});

describe('formatCompact and formatMoneyCompact', () => {
  it.each([
    ['391035000000', '391.0 B'],
    ['2628553000000.00', '2.6 T'],
    ['1500000000', '1.5 B'],
    ['-2500000', '-2.5 M'],
    ['999', '999'],
    ['not a number', 'not a number'],
  ])('%s → %s', (amount, expected) => {
    expect(formatCompact(amount)).toBe(expected);
  });

  it('prefixes US dollars and suffixes other currencies', () => {
    expect(formatMoneyCompact({ amount: '2000000000', currency: 'USD' })).toBe(
      'US$2.0 B',
    );
    expect(formatMoneyCompact({ amount: '2000000000', currency: 'EUR' })).toBe(
      '2.0 B EUR',
    );
  });
});

describe('company labels', () => {
  it('names every scorecard and inactive reason', () => {
    expect(scorecardLabel('INSURANCE')).toBe('Insurance');
    expect(scorecardLabel('REIT')).toBe('REIT');
    expect(inactiveReasonLabel('BELOW_SIZE_THRESHOLD')).toBe(
      'Below size threshold',
    );
    expect(inactiveReasonLabel('EXCLUDED_TYPE')).toBe('Excluded company type');
  });

  it('reads a date as a calendar day', () => {
    expect(formatDate('2024-06-28')).toBe('28 Jun 2024');
    expect(formatDate('garbage')).toBe('garbage');
  });
});

describe('market formatting (web-routes.md "Formatting")', () => {
  it('writes a ratio as a percentage with 1 decimal and a real minus sign', () => {
    expect(formatRatioPercent('-0.321456')).toBe('\u221232.1%');
    expect(formatRatioPercent('0.050000')).toBe('5.0%');
    expect(formatRatioPercent('0.000000')).toBe('0.0%');
    expect(formatRatioPercent('-0.000400')).toBe('0.0%');
    expect(formatRatioPercent('n/a')).toBe('n/a');
  });

  it('writes prices with 2 decimals, or 4 under 1.00', () => {
    expect(formatPrice('129.040000')).toBe('129.04');
    expect(formatPrice('0.451234')).toBe('0.4512');
    expect(formatPrice('x')).toBe('x');
    expect(formatMoneyPrice({ amount: '129.040000', currency: 'USD' })).toBe(
      'US$129.04',
    );
    expect(formatMoneyPrice({ amount: '12.5', currency: 'EUR' })).toBe(
      '12.50 EUR',
    );
  });
});
