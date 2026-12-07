import type { UserProfile } from '@/app/lib/definitions';
import { currencyLabel, greeting, initials } from '@/app/lib/format';
import Avatar from '@/app/ui/home/avatar';

/** The signed-in user's greeting, email, avatar and base currency (US1). */
export default function ProfileCard({ profile }: { profile: UserProfile }) {
  const hello = greeting(profile);
  return (
    <section
      aria-labelledby="profile-heading"
      className="flex items-center gap-4 rounded-xl border border-line bg-surface p-6"
    >
      <Avatar
        url={profile.avatarUrl}
        initials={initials(profile)}
        name={profile.displayName ?? profile.email ?? 'you'}
      />
      <div className="min-w-0">
        <h1
          id="profile-heading"
          className="font-display text-2xl font-bold text-ink"
        >
          {hello}
        </h1>
        {profile.email ? (
          <p className="truncate text-ink-2">{profile.email}</p>
        ) : null}
        <p className="mt-1 text-sm text-muted">
          Base currency: {currencyLabel(profile.baseCurrency)}
        </p>
      </div>
    </section>
  );
}
