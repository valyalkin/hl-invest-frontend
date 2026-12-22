import Form from 'next/form';
import { EXCHANGES, SCORECARD_MODELS } from '@/app/lib/company-query';
import type { CompanyQuery } from '@/app/lib/definitions';
import { scorecardLabel } from '@/app/lib/format';

const EXCHANGE_NAMES = { XNYS: 'NYSE', XNAS: 'Nasdaq' } as const;

const SORTS = [
  ['name,asc', 'Name (A–Z)'],
  ['name,desc', 'Name (Z–A)'],
  ['publicFloat,desc', 'Public float (largest first)'],
  ['publicFloat,asc', 'Public float (smallest first)'],
  ['drawdown,asc', 'Drawdown (largest fall first)'],
  ['drawdown,desc', 'Drawdown (smallest fall first)'],
  ['marketCap,desc', 'Market cap (largest first)'],
  ['marketCap,asc', 'Market cap (smallest first)'],
  ['enterpriseValue,desc', 'Enterprise value (largest first)'],
  ['enterpriseValue,asc', 'Enterprise value (smallest first)'],
] as const;

const field = 'flex flex-col gap-1 text-sm font-medium text-ink-2';
const control =
  'rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand';

/**
 * Search, filters and sort as a GET form: submitting writes every value to the URL and, because the
 * page number is not a field, starts again at the first page. Works without JavaScript.
 */
export default function CompanyFilters({ query }: { query: CompanyQuery }) {
  return (
    <Form
      action="/companies"
      role="search"
      aria-label="Companies"
      className="flex flex-wrap items-end gap-3"
    >
      <label className={`${field} min-w-56 flex-1`}>
        Search
        <input
          type="search"
          name="q"
          defaultValue={query.q ?? ''}
          maxLength={64}
          placeholder="Name or ticker"
          className={control}
        />
      </label>
      <label className={field}>
        Exchange
        <select
          name="exchange"
          defaultValue={query.exchange ?? ''}
          className={control}
        >
          <option value="">All</option>
          {EXCHANGES.map((mic) => (
            <option key={mic} value={mic}>
              {EXCHANGE_NAMES[mic]}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        Scorecard
        <select
          name="scorecardModel"
          defaultValue={query.scorecardModel ?? ''}
          className={control}
        >
          <option value="">All</option>
          {SCORECARD_MODELS.map((model) => (
            <option key={model} value={model}>
              {scorecardLabel(model)}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        Cyclical
        <select
          name="cyclical"
          defaultValue={
            query.cyclical === undefined ? '' : String(query.cyclical)
          }
          className={control}
        >
          <option value="">All</option>
          <option value="true">Cyclical</option>
          <option value="false">Not cyclical</option>
        </select>
      </label>
      <label className={field}>
        Status
        <select
          name="status"
          defaultValue={query.status ?? 'ACTIVE'}
          className={control}
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </label>
      <label className={field}>
        Sort
        <select
          name="sort"
          defaultValue={query.sort ?? 'name,asc'}
          className={control}
        >
          {SORTS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Apply
      </button>
    </Form>
  );
}
