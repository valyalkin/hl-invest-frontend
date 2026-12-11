/**
 * Shown, without a way to dismiss it, on every page that displays company figures (Constitution II,
 * 002 FR-026).
 */
export default function NotAdviceNotice() {
  return (
    <p
      role="note"
      className="rounded-lg border border-warn/30 bg-warn-tint px-4 py-3 text-sm text-ink"
    >
      <strong className="font-semibold">
        Decision support, not financial advice.
      </strong>{' '}
      Figures are as reported to the SEC and may contain errors; check the
      linked filing.
    </p>
  );
}
