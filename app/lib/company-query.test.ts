import { describe, expect, it } from 'vitest';
import {
  companiesHref,
  isFiltered,
  parseCompanyQuery,
} from '@/app/lib/company-query';

describe('parseCompanyQuery', () => {
  it('keeps known values', () => {
    expect(
      parseCompanyQuery({
        q: ' goog ',
        exchange: 'XNAS',
        scorecardModel: 'REIT',
        cyclical: 'true',
        status: 'INACTIVE',
        sort: 'publicFloat,asc',
        page: '2',
      }),
    ).toEqual({
      q: 'goog',
      exchange: 'XNAS',
      scorecardModel: 'REIT',
      cyclical: true,
      status: 'INACTIVE',
      sort: 'publicFloat,asc',
      page: 2,
    });
  });

  it('drops unknown or malformed values instead of failing', () => {
    expect(
      parseCompanyQuery({
        q: '   ',
        exchange: 'XLON',
        scorecardModel: 'FINANCIAL',
        cyclical: 'maybe',
        status: 'GONE',
        sort: 'cik,asc',
        page: '-1',
      }),
    ).toEqual({
      q: undefined,
      exchange: undefined,
      scorecardModel: undefined,
      cyclical: undefined,
      status: undefined,
      sort: undefined,
      page: undefined,
    });
  });

  it('takes the first of repeated params and caps the search at 64 characters', () => {
    const query = parseCompanyQuery({ q: ['x'.repeat(80), 'y'], page: '1.5' });
    expect(query.q).toHaveLength(64);
    expect(query.page).toBeUndefined();
  });
});

describe('isFiltered', () => {
  it.each([
    [{}, false],
    [{ status: 'ACTIVE' as const, sort: 'name,desc' as const }, false],
    [{ q: 'a' }, true],
    [{ cyclical: false }, true],
    [{ status: 'INACTIVE' as const }, true],
  ])('%j → %s', (query, expected) => {
    expect(isFiltered(query)).toBe(expected);
  });
});

describe('companiesHref', () => {
  it('keeps the query and sets the page, leaving page 0 out', () => {
    expect(companiesHref({ q: 'a b', scorecardModel: 'BANK' }, 2)).toBe(
      '/companies?q=a+b&scorecardModel=BANK&page=2',
    );
    expect(companiesHref({ sort: 'name,desc', page: 3 }, 0)).toBe(
      '/companies?sort=name%2Cdesc',
    );
    expect(companiesHref({}, 0)).toBe('/companies');
  });
});

describe('parseCompanyQuery market sorts (003 US1)', () => {
  it.each([
    'drawdown,asc',
    'drawdown,desc',
    'marketCap,desc',
    'enterpriseValue,asc',
  ])('accepts %s', (sort) => {
    expect(parseCompanyQuery({ sort }).sort).toBe(sort);
  });
});
