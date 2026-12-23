import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, UnauthenticatedError } from '@/app/lib/definitions';

const { authedFetch, revalidatePath, redirect } = vi.hoisted(() => ({
  authedFetch: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vi.mock('@/app/lib/api', () => ({ authedFetch }));
vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('next/navigation', () => ({ redirect }));

import { updateBaseCurrency } from '@/app/(protected)/settings/actions';

function form(value?: string): FormData {
  const data = new FormData();
  if (value !== undefined) {
    data.set('baseCurrency', value);
  }
  return data;
}

describe('updateBaseCurrency', () => {
  beforeEach(() => vi.clearAllMocks());

  it('patches the profile and refreshes every page', async () => {
    authedFetch.mockResolvedValue({ baseCurrency: 'CAD' });

    const state = await updateBaseCurrency({ status: 'idle' }, form('CAD'));

    expect(authedFetch).toHaveBeenCalledWith('/api/v1/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: '{"baseCurrency":"CAD"}',
    });
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout');
    expect(state).toEqual({ status: 'saved', baseCurrency: 'CAD' });
  });

  it('refuses anything but USD or CAD without calling the API', async () => {
    const state = await updateBaseCurrency({ status: 'idle' }, form('EUR'));

    expect(state).toEqual({ status: 'error', message: 'Choose USD or CAD.' });
    expect(authedFetch).not.toHaveBeenCalled();
    expect(await updateBaseCurrency({ status: 'idle' }, form())).toMatchObject({
      status: 'error',
    });
  });

  it('reports an API refusal with its reference', async () => {
    authedFetch.mockRejectedValue(
      new ApiError(422, 'urn:problem:hl-invest:unprocessable-entity', 't-1'),
    );

    const state = await updateBaseCurrency({ status: 'idle' }, form('CAD'));

    expect(state).toEqual({
      status: 'error',
      message: 'Could not save the base currency (reference t-1).',
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('sends an expired session to sign in and back to Settings', async () => {
    authedFetch.mockRejectedValue(new UnauthenticatedError('t-2'));

    await expect(
      updateBaseCurrency({ status: 'idle' }, form('CAD')),
    ).rejects.toThrow('NEXT_REDIRECT');
    expect(redirect).toHaveBeenCalledWith('/auth/login?returnTo=/settings');
  });
});
