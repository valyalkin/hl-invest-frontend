import type { Route } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { formatDate } from '@/app/lib/format';

const control =
  'rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand';
const button =
  'rounded-md border border-line px-3 py-2 text-sm font-medium text-ink-2 hover:bg-line-soft focus-visible:outline-2 focus-visible:outline-brand';

type Props = {
  companyId: string;
  /** The URL's `asOf`, when set; absent means today. */
  asOf?: string;
  today: string;
};

/**
 * "As known on" (FR-014): a GET form writing `?asOf=` to the URL, so the view is shareable and
 * works without JavaScript. "Today" drops the parameter.
 */
export default function AsOfPicker({ companyId, asOf, today }: Props) {
  const path = `/companies/${companyId}`;
  return (
    <div className="flex flex-col gap-2">
      <Form
        action={path}
        aria-label="Choose an as-of date"
        className="flex flex-wrap items-end gap-2"
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-ink-2">
          As known on
          <input
            type="date"
            name="asOf"
            defaultValue={asOf ?? today}
            max={today}
            required
            className={control}
          />
        </label>
        <button type="submit" className={button}>
          Show
        </button>
        {asOf && (
          <Link href={path as Route} className={button}>
            Today
          </Link>
        )}
      </Form>
      {asOf && (
        <p role="status" className="text-sm text-warn">
          Showing what was known on {formatDate(asOf)}: filings made later,
          including restatements, are left out.
        </p>
      )}
    </div>
  );
}
