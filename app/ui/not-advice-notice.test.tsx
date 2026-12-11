import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import NotAdviceNotice from '@/app/ui/not-advice-notice';

it('shows the full notice, with no way to dismiss it', () => {
  render(<NotAdviceNotice />);
  expect(screen.getByRole('note')).toHaveTextContent(
    'Decision support, not financial advice. Figures are as reported to the SEC and may contain errors; check the linked filing.',
  );
  expect(screen.queryByRole('button')).toBeNull();
});
