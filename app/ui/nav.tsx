import Link from 'next/link';
import { Suspense } from 'react';
import NavLinks, { NavList } from '@/app/ui/nav-links';
import SignOutLink from '@/app/ui/sign-out-link';

/** The signed-in header: app name, Home and Data status, and Sign out (FR-009, US4). */
export default function Nav() {
  return (
    <header className="border-b border-line bg-surface">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3"
      >
        <div className="flex items-center gap-6">
          <Link
            href="/home"
            className="font-display text-lg font-bold text-brand-strong"
          >
            HL Invest
          </Link>
          {/* The path is runtime data on a dynamic route such as /companies/[id]. */}
          <Suspense fallback={<NavList pathname={null} />}>
            <NavLinks />
          </Suspense>
        </div>
        <SignOutLink />
      </nav>
    </header>
  );
}
