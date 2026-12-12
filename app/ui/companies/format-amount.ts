import { formatCompact } from '@/app/lib/format';

const MINUS = '−';

function signed(text: string): string {
  return text.startsWith('-') ? `${MINUS}${text.slice(1)}` : text;
}

/** "15.41 B" — two decimals, for share counts. */
function compactShares(amount: number): string {
  const scales: ReadonlyArray<readonly [number, string]> = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  const scale = scales.find(([limit]) => Math.abs(amount) >= limit);
  return scale
    ? `${(amount / scale[0]).toFixed(2)} ${scale[1]}`
    : amount.toFixed(0);
}

/**
 * A fact value for the table (web-routes.md "Facts table"): `391.0 B`, `15.41 B sh`,
 * `6.08 USD/sh`; money in another currency carries its code (`391.0 B EUR`); negatives use a
 * minus sign. Display only: the exact value stays in the disclosure.
 */
export function formatFactAmount(value: string, unit: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return value;
  }
  if (unit === 'shares') {
    return signed(`${compactShares(amount)} sh`);
  }
  const perShare = /^([A-Z]{3})\/shares$/.exec(unit);
  if (perShare) {
    return signed(`${amount.toFixed(2)} ${perShare[1]}/sh`);
  }
  const compact = formatCompact(value);
  return signed(unit === 'USD' ? compact : `${compact} ${unit}`);
}

/** The exact value with thousands separators and its unit: "391,035,000,000 USD". */
export function formatExact(value: string, unit: string): string {
  const [whole = '', fraction] = value.replace(/^-/, '').split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const number = fraction ? `${grouped}.${fraction}` : grouped;
  return `${value.startsWith('-') ? MINUS : ''}${number} ${unit}`;
}
