import Link from 'next/link';

export default function CompanyNotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="font-display text-2xl font-bold text-ink">
        Company not found
      </h1>
      <p className="text-ink-2">
        There is no company with this address in the universe.
      </p>
      <Link
        href="/companies"
        className="font-semibold text-brand-strong underline"
      >
        Back to Companies
      </Link>
    </div>
  );
}
