'use client';

import { useState } from 'react';

/**
 * The identity provider's picture, or the initials when there is none or it fails to load, or a
 * neutral icon when there are no initials either. Client only for the onError fallback.
 */
export default function Avatar({
  url,
  initials,
  name,
}: {
  url: string | null;
  initials: string | null;
  name: string;
}) {
  const [failed, setFailed] = useState(false);
  const box =
    'flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-tint text-lg font-semibold text-brand-strong';

  if (url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- any https host; next/image would need each one listed
      <img
        src={url}
        alt={`${name}’s avatar`}
        referrerPolicy="no-referrer"
        className={`${box} object-cover`}
        onError={() => setFailed(true)}
      />
    );
  }
  if (initials) {
    return (
      <span role="img" aria-label={`${name}’s initials`} className={box}>
        {initials}
      </span>
    );
  }
  return (
    <span role="img" aria-label="No avatar" className={box}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-7 fill-current"
      >
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z" />
      </svg>
    </span>
  );
}
