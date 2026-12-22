import { useCallback, useEffect } from 'react';
import { usePersistentState } from '@/shared/hooks/usePersistentState';

export type Theme = 'light' | 'dark';

const systemTheme = (): Theme => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function useTheme() {
  const [theme, setTheme] = usePersistentState<Theme>('pokemon-agenda.theme', systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), [setTheme]);

  return { theme, toggleTheme };
}
