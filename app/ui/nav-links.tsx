'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const NAV_LINKS: ReadonlyArray<{ href: Route; label: string }> = [
  { href: '/home', label: 'Home' },
  { href: '/companies', label: 'Companies' },
  { href: '/data-status', label: 'Data status' },
];

/** The sections, the current one marked with aria-current (FR-009). Client only for the path. */
export default function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex gap-1">
      {NAV_LINKS.map(({ href, label }) => {
        const current = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={current ? 'page' : undefined}
              className={`rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand ${
                current
                  ? 'bg-brand-tint text-brand-strong'
                  : 'text-ink-2 hover:bg-line-soft'
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
