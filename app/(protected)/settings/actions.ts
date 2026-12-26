'use server';

import type { Route } from 'next';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { authedFetch } from '@/app/lib/api';
import {
  ApiError,
  BASE_CURRENCIES,
  type BaseCurrency,
  UnauthenticatedError,
  type UserProfile,
} from '@/app/lib/definitions';

export type SettingsState =
  | { status: 'idle' }
  | { status: 'saved'; baseCurrency: BaseCurrency }
  | { status: 'error'; message: string };

function isBaseCurrency(value: unknown): value is BaseCurrency {
  return (BASE_CURRENCIES as readonly unknown[]).includes(value);
}

/**
 * Saves the base currency (PATCH /api/v1/users/me, 003 FR-018), then refreshes every page so the
 * header and list amounts show the new conversion.
 */
export async function updateBaseCurrency(
  _previous: SettingsState,
  form: FormData,
): Promise<SettingsState> {
  const baseCurrency = form.get('baseCurrency');
  if (!isBaseCurrency(baseCurrency)) {
    return { status: 'error', message: 'Choose USD or CAD.' };
  }
  let profile: UserProfile;
  try {
    profile = await authedFetch<UserProfile>('/api/v1/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseCurrency }),
    });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      redirect('/auth/login?returnTo=/settings' as Route);
    }
    if (error instanceof ApiError) {
      return {
        status: 'error',
        message: `Could not save the base currency (reference ${error.traceId ?? 'unknown'}).`,
      };
    }
    throw error;
  }
  revalidatePath('/', 'layout');
  return { status: 'saved', baseCurrency: profile.baseCurrency };
}
