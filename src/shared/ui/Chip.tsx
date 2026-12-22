import type { ReactNode } from 'react';

interface ChipProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
}

export function Chip({ selected, onClick, children, count }: ChipProps) {
  const tone = selected
    ? 'border-accent bg-accent text-accent-ink'
    : 'border-line bg-surface text-ink hover:bg-surface-2';

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${tone}`}
    >
      {children}
      {count !== undefined && <span className="text-xs tabular-nums opacity-70">{count}</span>}
    </button>
  );
}
