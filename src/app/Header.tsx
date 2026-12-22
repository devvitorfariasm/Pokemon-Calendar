import { CalendarDays, Moon, Sun } from 'lucide-react';
import type { Theme } from '@/shared/hooks/useTheme';
import { GHOST_BUTTON_CLASS } from '@/shared/ui/styles';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const nextThemeLabel = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-ink">
          <CalendarDays aria-hidden className="size-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Agenda Pokémon</h1>
          <p className="text-sm text-ink-soft">Encontre torneios oficiais e mande para o seu Google Agenda.</p>
        </div>
      </div>
      <button type="button" onClick={onToggleTheme} aria-label={nextThemeLabel} title={nextThemeLabel} className={GHOST_BUTTON_CLASS}>
        {theme === 'dark' ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
      </button>
    </header>
  );
}
