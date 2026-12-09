import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  failedRun,
  HEARTBEAT_ID,
  job,
  jobRunPage,
  jobStatusPage,
  profile,
  run,
} from '@/mocks/fixtures';

const { ensureMyProfile, fetchJobStatuses, fetchJobRuns } = vi.hoisted(() => ({
  ensureMyProfile: vi.fn(),
  fetchJobStatuses: vi.fn(),
  fetchJobRuns: vi.fn(),
}));
vi.mock('@/app/lib/data', () => ({
  ensureMyProfile,
  fetchJobStatuses,
  fetchJobRuns,
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/home' }));

import { metadata as homeMetadata } from '@/app/(protected)/home/page';
import { metadata as dataStatusMetadata } from '@/app/(protected)/data-status/page';
import ProtectedLayout from '@/app/(protected)/layout';
import Jobs from '@/app/ui/data-status/jobs';
import Profile from '@/app/ui/home/profile';

describe('protected pages', () => {
  it('are titled and never indexed', () => {
    expect(homeMetadata).toMatchObject({
      title: 'Home',
      robots: { index: false, follow: false },
    });
    expect(dataStatusMetadata).toMatchObject({
      title: 'Data status',
      robots: { index: false, follow: false },
    });
  });

  it('the layout wraps a page in the navigation', () => {
    render(
      <ProtectedLayout>
        <p>content</p>
      </ProtectedLayout>,
    );
    expect(
      screen.getByRole('navigation', { name: 'Main' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('content');
  });
});

describe('Profile', () => {
  it('shows the record from ensureMyProfile', async () => {
    ensureMyProfile.mockResolvedValue(profile);
    render(await Profile());
    expect(
      screen.getByRole('heading', { name: 'Hello, Alex Example' }),
    ).toBeInTheDocument();
  });
});

describe('Jobs', () => {
  it('loads each job’s runs by id and shows both', async () => {
    fetchJobStatuses.mockResolvedValue(
      jobStatusPage([job({ latestRun: failedRun })]),
    );
    fetchJobRuns.mockResolvedValue(jobRunPage([failedRun, run()]));
    render(await Jobs());
    expect(
      screen.getByRole('region', { name: 'Heartbeat' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('table', { name: /Recent runs/ }),
    ).toBeInTheDocument();
    expect(fetchJobRuns).toHaveBeenCalledWith(HEARTBEAT_ID);
  });

  it('says so when no job is registered', async () => {
    fetchJobStatuses.mockResolvedValue(jobStatusPage([]));
    render(await Jobs());
    expect(screen.getByText('No jobs are registered.')).toBeInTheDocument();
  });
});
