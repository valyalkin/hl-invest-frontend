const shimmer =
  'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent';

/** Mirrors ProfileCard. */
export function ProfileCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="profile-skeleton"
      className={`${shimmer} flex items-center gap-4 rounded-xl border border-line bg-surface p-6`}
    >
      <div className="size-14 rounded-full bg-line-soft" />
      <div className="flex flex-col gap-2">
        <div className="h-6 w-56 rounded bg-line-soft" />
        <div className="h-4 w-40 rounded bg-line-soft" />
        <div className="h-3 w-48 rounded bg-line-soft" />
      </div>
    </div>
  );
}

/** Mirrors one JobPanel and the Recent runs table. */
/** The Metrics guide: a few entry cards. */
export function MetricsGuideSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="metrics-guide-skeleton"
      className="flex flex-col gap-4"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className={`${shimmer} rounded-xl border border-line bg-surface p-5`}
        >
          <div className="h-5 w-48 rounded bg-line-soft" />
          <div className="mt-3 h-4 rounded bg-line-soft" />
          <div className="mt-2 h-4 w-2/3 rounded bg-line-soft" />
        </div>
      ))}
    </div>
  );
}

/** The Coverage section: the counts card and a table. */
export function CoverageSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="coverage-skeleton"
      className="flex flex-col gap-6"
    >
      <div
        className={`${shimmer} grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-6 sm:grid-cols-4`}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-12 rounded bg-line-soft" />
        ))}
      </div>
      <div
        className={`${shimmer} rounded-xl border border-line bg-surface p-6`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="mb-3 h-5 rounded bg-line-soft last:mb-0" />
        ))}
      </div>
    </div>
  );
}

export function DataStatusSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="data-status-skeleton"
      className="flex flex-col gap-6"
    >
      <div
        className={`${shimmer} rounded-xl border border-line bg-surface p-6`}
      >
        <div className="h-6 w-40 rounded bg-line-soft" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-10 rounded bg-line-soft" />
          ))}
        </div>
      </div>
      <div
        className={`${shimmer} rounded-xl border border-line bg-surface p-6`}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="mb-3 h-5 rounded bg-line-soft last:mb-0" />
        ))}
      </div>
    </div>
  );
}

/** Mirrors the Companies filters and table. */
export function CompaniesSkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="companies-skeleton"
      className="flex flex-col gap-4"
    >
      <div className="h-10 rounded bg-line-soft" />
      <div
        className={`${shimmer} rounded-xl border border-line bg-surface p-6`}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="mb-3 h-5 rounded bg-line-soft last:mb-0" />
        ))}
      </div>
    </div>
  );
}

export function CompanySkeleton() {
  return (
    <div
      aria-hidden="true"
      data-testid="company-skeleton"
      className="flex flex-col gap-4"
    >
      <div className="h-8 w-72 rounded bg-line-soft" />
      <div className="h-16 rounded bg-line-soft" />
      <div
        className={`${shimmer} rounded-xl border border-line bg-surface p-6`}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="mb-3 h-5 rounded bg-line-soft last:mb-0" />
        ))}
      </div>
    </div>
  );
}
