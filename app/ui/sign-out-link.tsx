/**
 * A plain link, not a fetch: the SDK route clears the cookie, ends the Auth0 session and returns
 * to `/` (US4). No prefetch, so hovering never signs anyone out.
 */
export default function SignOutLink() {
  return (
    <a
      href="/auth/logout"
      className="rounded-md px-3 py-2 text-sm font-medium text-ink-2 hover:bg-line-soft focus-visible:outline-2 focus-visible:outline-brand"
    >
      Sign out
    </a>
  );
}
