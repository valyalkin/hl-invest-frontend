'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;

/** "2026-12-08 06:00 UTC": what the server renders, since it cannot know the browser's zone. */
export function utcText(iso: string): string {
  const date = new Date(iso);
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

/** The same instant in the browser's zone, with the zone named: "Dec 8, 2026, 1:00 AM EST". */
export function localText(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(undefined, {
    // dateStyle/timeStyle cannot be combined with timeZoneName, so the fields are spelled out.
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
    timeZone,
  }).format(new Date(iso));
}

/**
 * An instant shown in the reader's time zone, labelled (research R-019). The server and the first
 * client render agree on UTC, so hydration never mismatches; the browser then switches to local.
 */
export default function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => localText(iso),
    () => utcText(iso),
  );
  return <time dateTime={iso}>{text}</time>;
}
