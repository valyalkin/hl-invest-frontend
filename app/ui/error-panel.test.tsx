import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

import ErrorPanel from '@/app/ui/error-panel';

describe('ErrorPanel', () => {
  it('shows a friendly message and the reference, never internals', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = Object.assign(
      new Error('API request failed with 500 at db.internal'),
      { digest: '12345' },
    );
    render(<ErrorPanel error={error} reset={vi.fn()} boundary="home" />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Reference: 12345')).toBeInTheDocument();
    expect(screen.getByRole('alert')).not.toHaveTextContent(/500|db\.internal/);
  });

  it('Try again refreshes the route and resets the boundary', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reset = vi.fn();
    render(<ErrorPanel error={new Error('x')} reset={reset} boundary="home" />);

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(refresh).toHaveBeenCalled();
    expect(reset).toHaveBeenCalled();
    expect(screen.queryByText(/Reference:/)).toBeNull();
  });

  it('reports the error with its boundary', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ErrorPanel
        error={new Error('boom')}
        reset={vi.fn()}
        boundary="data-status"
      />,
    );
    expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({
      boundary: 'data-status',
      message: 'boom',
    });
  });
});
