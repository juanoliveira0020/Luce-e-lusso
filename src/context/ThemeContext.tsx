import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { THEMES, type ThemeId } from '../data/site';
import { load, save } from '../services/storage';

const Context = createContext<{ theme: ThemeId; setTheme: (t: ThemeId) => void }>({ theme: 'pearl', setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const stored = load<ThemeId>('theme', 'pearl');
    return THEMES.some((t) => t.id === stored) ? stored : 'pearl';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('theme', theme);
    const color = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  return <Context.Provider value={{ theme, setTheme }}>{children}</Context.Provider>;
}

export const useTheme = () => useContext(Context);
