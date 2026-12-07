import { ensureMyProfile } from '@/app/lib/data';
import ProfileCard from '@/app/ui/home/profile-card';

/** Creates or refreshes the user's record and shows it (US1). Renders inside <Suspense>. */
export default async function Profile() {
  const profile = await ensureMyProfile();
  return <ProfileCard profile={profile} />;
}
