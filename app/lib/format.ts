import type {
  BaseCurrency,
  JobStatus,
  ProfileNames,
} from '@/app/lib/definitions';

/** The greeting on Home: the name, else the email, else a plain welcome (data-model.md). */
export function greeting(profile: ProfileNames): string {
  const name = profile.displayName?.trim() || profile.email?.trim();
  return name ? `Hello, ${name}` : 'Welcome';
}

/** Up to two initials from the name, else the email's first letter, else null. */
export function initials(profile: ProfileNames): string | null {
  const name = profile.displayName?.trim();
  if (name) {
    const letters = name
      .split(/\s+/)
      .map((word) => word[0])
      .filter((letter): letter is string => letter !== undefined);
    return (
      (letters[0] ?? '') + (letters.length > 1 ? (letters.at(-1) ?? '') : '')
    ).toUpperCase();
  }
  const first = profile.email?.trim()[0];
  return first ? first.toUpperCase() : null;
}

const CURRENCY_NAMES: Record<BaseCurrency, string> = {
  USD: 'US dollar',
  CAD: 'Canadian dollar',
};

export function currencyLabel(code: BaseCurrency): string {
  return `${CURRENCY_NAMES[code]} (${code})`;
}

/** "812 ms", "4 s", "1 min 12 s", "2 h 5 min". */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${Math.round(ms)} ms`;
  }
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) {
    return `${seconds} s`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    const rest = seconds % 60;
    return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

const DURATION =
  /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

/** Whole hours in an ISO 8601 duration such as `PT48H` or `P2D`; null when it cannot be read. */
export function durationHours(iso: string): number | null {
  const match = DURATION.exec(iso);
  if (!match || iso === 'P' || iso.endsWith('T')) {
    return null;
  }
  const [, days, hours, minutes, seconds] = match;
  const total =
    Number(days ?? 0) * 24 +
    Number(hours ?? 0) +
    Number(minutes ?? 0) / 60 +
    Number(seconds ?? 0) / 3600;
  return Math.round(total);
}

/** "No successful run in the last 48 hours", from the job's `staleAfter`. */
export function staleMessage(staleAfter: string): string {
  const hours = durationHours(staleAfter);
  if (hours === null) {
    return 'No recent successful run';
  }
  return `No successful run in the last ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

export type RunBadge = 'Running' | 'Succeeded' | 'Failed' | 'Timed out';

/** What the job panel shows (contracts/web-routes.md "Data status: display rules"). */
export type JobDisplayState = {
  /** The latest run's badge; null when the job has never run. */
  badge: RunBadge | null;
  /** "No runs yet" when the job has never run. */
  noRuns: boolean;
  stale: boolean;
  /** Finish time, duration and counts are shown only for a finished run. */
  showFinish: boolean;
  /** Set for FAILED and TIMED_OUT (always "Timed out" for the latter). */
  failureReason: string | null;
  /** Shown whenever there is one, including after a failure. */
  showLastSuccess: boolean;
};

const BADGES: Record<NonNullable<JobStatus['latestRun']>['status'], RunBadge> =
  {
    RUNNING: 'Running',
    SUCCEEDED: 'Succeeded',
    FAILED: 'Failed',
    TIMED_OUT: 'Timed out',
  };

export function runBadge(
  status: NonNullable<JobStatus['latestRun']>['status'],
): RunBadge {
  return BADGES[status];
}

export function jobDisplayState(job: JobStatus): JobDisplayState {
  const run = job.latestRun;
  if (!run) {
    return {
      badge: null,
      noRuns: true,
      stale: job.stale,
      showFinish: false,
      failureReason: null,
      showLastSuccess: job.lastSuccessfulRun !== null,
    };
  }
  const failed = run.status === 'FAILED' || run.status === 'TIMED_OUT';
  return {
    badge: runBadge(run.status),
    noRuns: false,
    stale: job.stale,
    showFinish: run.status === 'SUCCEEDED' || run.status === 'FAILED',
    failureReason: failed
      ? run.status === 'TIMED_OUT'
        ? 'Timed out'
        : (run.failureReason ?? 'Failed')
      : null,
    showLastSuccess:
      job.lastSuccessfulRun !== null && run.status !== 'SUCCEEDED',
  };
}
