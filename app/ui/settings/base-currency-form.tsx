'use client';

import { useActionState } from 'react';
import {
  type SettingsState,
  updateBaseCurrency,
} from '@/app/(protected)/settings/actions';
import { BASE_CURRENCIES, type BaseCurrency } from '@/app/lib/definitions';

const LABELS: Record<BaseCurrency, string> = {
  USD: 'US dollar (USD)',
  CAD: 'Canadian dollar (CAD)',
};

/**
 * The base currency (003 US4): amounts in the company header and the Companies list are also shown
 * in it, at the ECB rate of their date. Facts, drawdown and charts stay in the company's currency.
 */
export default function BaseCurrencyForm({
  current,
}: {
  current: BaseCurrency;
}) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(
    updateBaseCurrency,
    { status: 'idle' },
  );
  const selected = state.status === 'saved' ? state.baseCurrency : current;
  return (
    <form action={action} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="font-semibold text-ink">Base currency</legend>
        <p className="text-sm text-ink-2">
          Prices, market cap, enterprise value and traded value are also shown
          in this currency, at the ECB reference rate of their date. Financial
          facts, drawdown and charts stay in the company&apos;s own currency.
        </p>
        {BASE_CURRENCIES.map((code) => (
          <label key={code} className="flex items-center gap-2 text-ink">
            <input
              type="radio"
              name="baseCurrency"
              value={code}
              defaultChecked={code === selected}
              className="accent-brand"
            />
            {LABELS[code]}
          </label>
        ))}
      </fieldset>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-surface focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-60"
        >
          {pending ? 'Saving…' : 'Save'}
        </button>
        <p role="status" className="text-sm text-ink-2">
          {state.status === 'saved' &&
            `Saved: amounts are also shown in ${state.baseCurrency}.`}
          {state.status === 'error' && state.message}
        </p>
      </div>
    </form>
  );
}
