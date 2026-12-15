import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CoverageList, {
  issueHref,
  parseIssue,
} from '@/app/ui/data-status/coverage-list';
import { coverageCompany, coverageCompanyPage, JPM_ID } from '@/mocks/fixtures';

describe('CoverageList', () => {
  it('marks the selected tab and links every tab through ?issue=', () => {
    render(<CoverageList issue="STALE" companies={coverageCompanyPage()} />);
    const tabs = screen.getByRole('navigation', { name: 'Coverage issues' });
    expect(within(tabs).getByRole('link', { name: 'Stale' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      within(tabs).getByRole('link', { name: 'Under 10 years' }),
    ).toHaveAttribute('href', '/data-status?issue=SHORT_HISTORY#coverage');
    expect(
      within(tabs).getByRole('link', { name: 'With gaps' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('rows link to company pages and show the coverage columns', () => {
    render(<CoverageList issue="STALE" companies={coverageCompanyPage()} />);
    const row = screen.getByRole('row', { name: /JPMorgan/ });
    expect(
      within(row).getByRole('link', { name: 'JPMorgan Chase & Co.' }),
    ).toHaveAttribute('href', `/companies/${JPM_ID}`);
    expect(row).toHaveTextContent('JPM');
    expect(row).toHaveTextContent('7');
    expect(row).toHaveTextContent('2');
    expect(row).toHaveTextContent('31 Dec 2024');
    expect(row).toHaveTextContent('14 Feb 2025');
    expect(within(row).getByText('Stale')).toBeInTheDocument();
  });

  it('missing dates are a dash, never a made-up date', () => {
    render(
      <CoverageList
        issue="SIZE_UNKNOWN"
        companies={coverageCompanyPage([
          coverageCompany({
            lastFiscalYearEnd: null,
            lastAnnualFiledOn: null,
            stale: false,
          }),
        ])}
      />,
    );
    const row = screen.getByRole('row', { name: /JPMorgan/ });
    expect(within(row).getAllByText('—')).toHaveLength(2);
    expect(within(row).queryByText('Stale')).toBeNull();
  });

  it('an empty tab says so', () => {
    render(<CoverageList issue="GAPS" companies={coverageCompanyPage([])} />);
    expect(
      screen.getByText('No active company has a gap.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('pages within the selected issue', () => {
    render(
      <CoverageList
        issue="GAPS"
        companies={coverageCompanyPage([coverageCompany()], 120)}
      />,
    );
    const pages = screen.getByRole('navigation', { name: 'Coverage pages' });
    expect(within(pages).getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/data-status?issue=GAPS&page=1#coverage',
    );
    expect(pages).toHaveTextContent('Page 1 of 3');
  });
});

describe('parseIssue and issueHref', () => {
  it('falls back to the first tab', () => {
    expect(parseIssue(undefined)).toBe('SHORT_HISTORY');
    expect(parseIssue('BROKEN')).toBe('SHORT_HISTORY');
    expect(parseIssue(['STALE', 'GAPS'])).toBe('STALE');
    expect(issueHref('STALE', 2)).toBe(
      '/data-status?issue=STALE&page=2#coverage',
    );
  });
});
