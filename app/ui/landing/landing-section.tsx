import { getSession } from '@/app/lib/auth';
import LandingActions from '@/app/ui/landing/landing-actions';
import SignInNotice from '@/app/ui/landing/sign-in-notice';

/** The dynamic part of `/`: reads the session and the query, so it renders inside <Suspense>. */
export default async function LandingSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ signin }, session] = await Promise.all([searchParams, getSession()]);
  return (
    <div className="flex flex-col items-start gap-4">
      {signin === 'failed' ? <SignInNotice /> : null}
      <LandingActions signedIn={session !== null} />
    </div>
  );
}
