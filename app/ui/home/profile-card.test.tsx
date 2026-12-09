import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProfileCard from '@/app/ui/home/profile-card';
import { profile } from '@/mocks/fixtures';

describe('ProfileCard', () => {
  it('greets by name with email, avatar and the USD base currency', () => {
    render(<ProfileCard profile={profile} />);
    expect(
      screen.getByRole('heading', { name: 'Hello, Alex Example' }),
    ).toBeInTheDocument();
    expect(screen.getByText('alex@example.com')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Alex Example’s avatar' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Base currency: US dollar (USD)'),
    ).toBeInTheDocument();
  });

  it('falls back to the email, with initials and no picture', () => {
    render(
      <ProfileCard
        profile={{ ...profile, displayName: null, avatarUrl: null }}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Hello, alex@example.com' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('says Welcome with neither name nor email', () => {
    render(
      <ProfileCard
        profile={{
          ...profile,
          displayName: null,
          email: null,
          avatarUrl: null,
          baseCurrency: 'CAD',
        }}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Welcome' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'No avatar' })).toBeInTheDocument();
    expect(
      screen.getByText('Base currency: Canadian dollar (CAD)'),
    ).toBeInTheDocument();
  });
});
