import 'server-only';

import type { Route } from 'next';
import { redirect } from 'next/navigation';
import { authedFetch } from '@/app/lib/api';
import {
  type JobRunPage,
  type JobStatusPage,
  UnauthenticatedError,
  type UserProfile,
} from '@/app/lib/definitions';

type Page = '/home' | '/data-status';

/**
 * Every read is per user and never cached. A rejected or unusable token sends the user to sign in
 * again and back to the page they were on (US5); any other failure propagates to the segment's
 * error boundary.
 */
async function read<T>(
  page: Page,
  path: `/api/v1/${string}`,
  init?: RequestInit,
): Promise<T> {
  try {
    return await authedFetch<T>(path, init);
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      redirect(`/auth/login?returnTo=${page}` as Route);
    }
    throw error;
  }
}

/**
 * Creates or refreshes the caller's record and returns it (PUT /api/v1/users/me). 200 and 201 are
 * the same to the UI. Idempotent, so safe on every view of Home.
 */
export async function ensureMyProfile(): Promise<UserProfile> {
  return read<UserProfile>('/home', '/api/v1/users/me', { method: 'PUT' });
}

/** Every registered job with its latest and last successful run (GET /api/v1/jobs). */
export async function fetchJobStatuses(): Promise<JobStatusPage> {
  return read<JobStatusPage>('/data-status', '/api/v1/jobs?size=50');
}

/** A job's 20 most recent runs, newest first. `jobId` is the `id` from fetchJobStatuses(). */
export async function fetchJobRuns(jobId: string): Promise<JobRunPage> {
  return read<JobRunPage>(
    '/data-status',
    `/api/v1/jobs/${encodeURIComponent(jobId)}/runs?size=20`,
  );
}
