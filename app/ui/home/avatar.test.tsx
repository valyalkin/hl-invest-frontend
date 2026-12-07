import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Avatar from '@/app/ui/home/avatar';

describe('Avatar', () => {
  it('shows the picture without sending a referrer', () => {
    render(
      <Avatar url="https://img.example/a.png" initials="AE" name="Alex" />,
    );
    const img = screen.getByRole('img', { name: 'Alex’s avatar' });
    expect(img).toHaveAttribute('src', 'https://img.example/a.png');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('falls back to the initials when the picture fails to load', () => {
    render(
      <Avatar url="https://img.example/a.png" initials="AE" name="Alex" />,
    );
    fireEvent.error(screen.getByRole('img', { name: 'Alex’s avatar' }));
    expect(
      screen.getByRole('img', { name: 'Alex’s initials' }),
    ).toHaveTextContent('AE');
  });

  it('shows the initials when there is no picture', () => {
    render(<Avatar url={null} initials="A" name="alex@example.com" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('shows a neutral icon with neither', () => {
    render(<Avatar url={null} initials={null} name="you" />);
    expect(screen.getByRole('img', { name: 'No avatar' })).toBeInTheDocument();
  });
});
