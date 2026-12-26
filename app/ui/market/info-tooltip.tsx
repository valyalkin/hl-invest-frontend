import { useId, type ReactNode } from 'react';

/**
 * A value with its inputs as a tooltip on hover and on keyboard focus (web-routes.md "Every amount
 * links its inputs"). Pure CSS like FactNameTooltip: works without JavaScript, and the tooltip is
 * the trigger's accessible description either way. The trigger is a plain button so it can take
 * focus; it does nothing when pressed.
 */
export default function InfoTooltip({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <span className="group relative inline-block">
      <button
        type="button"
        aria-describedby={id}
        className="cursor-help text-left text-ink underline decoration-line decoration-dotted underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand"
      >
        {label}
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute top-full left-0 z-30 mt-1 hidden w-72 rounded-md bg-ink px-3 py-2 text-xs font-normal whitespace-normal text-surface shadow-lg group-focus-within:block group-hover:block"
      >
        {children}
      </span>
    </span>
  );
}
