import Link from 'next/link';

const button =
  'inline-flex items-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

/**
 * Signed out: Sign in, a plain link to the SDK route (no prefetch, which would start a login).
 * Signed in: Open the app. Takes a boolean, never the session.
 */
export default function LandingActions({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <Link href="/home" className={button}>
        Open the app
      </Link>
    );
  }
  return (
    <a href="/auth/login" className={button}>
      Sign in
    </a>
  );
}
