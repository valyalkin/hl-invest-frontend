import Nav from '@/app/ui/nav';

/** Chrome for the signed-in pages. proxy.ts has already checked the session. */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </>
  );
}
