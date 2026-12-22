import type { ReactNode } from 'react';

interface StatusMessageProps {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'danger';
}

export function StatusMessage({ icon, title, children, action, tone = 'neutral' }: StatusMessageProps) {
  const iconTone = tone === 'danger' ? 'bg-danger-bg text-danger' : 'bg-accent-soft text-accent';

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line px-6 py-12 text-center">
      <span className={`grid size-12 place-items-center rounded-full ${iconTone}`}>{icon}</span>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {children && <p className="max-w-md text-sm text-ink-soft">{children}</p>}
      {action}
    </div>
  );
}
