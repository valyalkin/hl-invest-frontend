import { expect, it, vi } from 'vitest';

vi.mock('@/app/lib/data', () => ({ ensureMyProfile: vi.fn() }));
vi.mock('@/app/(protected)/settings/actions', () => ({
  updateBaseCurrency: vi.fn(),
}));

import { metadata } from '@/app/(protected)/settings/page';

it('is titled Settings and never indexed', () => {
  expect(metadata).toMatchObject({
    title: 'Settings',
    robots: { index: false, follow: false },
  });
});
