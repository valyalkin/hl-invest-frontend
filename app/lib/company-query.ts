import {
  COMPANY_SORTS,
  type CompanyQuery,
  type CompanySort,
  type CompanyStatus,
  type ExchangeMic,
  type ScorecardModel,
} from '@/app/lib/definitions';

export type SearchParams = Record<string, string | string[] | undefined>;

export const EXCHANGES: readonly ExchangeMic[] = ['XNYS', 'XNAS'];
export const SCORECARD_MODELS: readonly ScorecardModel[] = [
  'GENERAL',
  'BANK',
  'INSURANCE',
  'REIT',
];
export const STATUSES: readonly CompanyStatus[] = ['ACTIVE', 'INACTIVE'];

function first(value: string | string[] | undefined): string | undefined {
  const text = Array.isArray(value) ? value[0] : value;
  return text?.trim() || undefined;
}

function oneOf<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  return allowed.find((option) => option === value);
}

/**
 * The Companies list's state from the URL. Unknown or malformed values are dropped, so a hand-edited
 * URL shows the default list rather than an error.
 */
export function parseCompanyQuery(params: SearchParams): CompanyQuery {
  const q = first(params.q)?.slice(0, 64);
  const cyclical = first(params.cyclical);
  const page = Number(first(params.page));
  return {
    q,
    exchange: oneOf(first(params.exchange), EXCHANGES),
    scorecardModel: oneOf(first(params.scorecardModel), SCORECARD_MODELS),
    cyclical:
      cyclical === 'true' ? true : cyclical === 'false' ? false : undefined,
    status: oneOf(first(params.status), STATUSES),
    sort: oneOf<CompanySort>(first(params.sort), COMPANY_SORTS),
    page: Number.isInteger(page) && page > 0 ? page : undefined,
  };
}

/** True when the user narrowed the default list (search or any filter). */
export function isFiltered(query: CompanyQuery): boolean {
  return (
    query.q !== undefined ||
    query.exchange !== undefined ||
    query.scorecardModel !== undefined ||
    query.cyclical !== undefined ||
    query.status === 'INACTIVE'
  );
}

/** `/companies?…` for the same query on another page; page 0 is left out. */
export function companiesHref(query: CompanyQuery, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, page })) {
    if (value !== undefined && !(key === 'page' && value === 0)) {
      params.set(key, String(value));
    }
  }
  const search = params.toString();
  return search ? `/companies?${search}` : '/companies';
}
