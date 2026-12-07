/** Stale: the job has not succeeded recently. Warning colour, never a healthy one, and the word. */
export default function StaleBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-warn-tint px-2.5 py-0.5 text-xs font-semibold text-warn ring-1 ring-warn/30">
      Stale
    </span>
  );
}
