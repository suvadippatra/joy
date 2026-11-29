import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type AppFontMode = 'normal' | 'bold' | 'latex-premium';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: ThemeMode;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: ResolvedTheme;
  themeMode: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  fontMode: AppFontMode;
  setFontMode: (font: AppFontMode) => void;
};

const FONT_STORAGE_KEY = 'vite-ui-font-mode';

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

const initialState: ThemeProviderState = {
  theme: 'light',
  themeMode: 'light',
  setTheme: () => null,
  fontMode: 'normal',
  setFontMode: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
  children,
  defaultTheme = 'light',
  storageKey = 'vite-ui-theme',
  ...props
}: ThemeProviderProps) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(storageKey) as ThemeMode | null;
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    return defaultTheme;
  });

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    themeMode === 'system' ? resolveSystemTheme() : themeMode
  );

  const [fontMode, setFontModeState] = useState<AppFontMode>(() => {
    const saved = localStorage.getItem(FONT_STORAGE_KEY) as AppFontMode | null;
    if (saved === 'normal' || saved === 'bold' || saved === 'latex-premium') return saved;
    return 'normal';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (mode: ThemeMode) => {
      const nextResolved: ResolvedTheme = mode === 'system' ? resolveSystemTheme() : mode;
      setResolvedTheme(nextResolved);
      root.classList.remove('light', 'dark');
      root.classList.add(nextResolved);
    };

    applyTheme(themeMode);

    if (themeMode === 'system' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme('system');
      mql.addEventListener('change', listener);
      return () => mql.removeEventListener('change', listener);
    }
  }, [themeMode]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('font-mode-normal', 'font-mode-bold', 'font-mode-premium');
    if (fontMode === 'bold') {
      root.classList.add('font-mode-bold');
    } else if (fontMode === 'latex-premium') {
      root.classList.add('font-mode-premium');
    } else {
      root.classList.add('font-mode-normal');
    }
  }, [fontMode]);

  useEffect(() => {
    const syncFromStorage = () => {
      const savedTheme = localStorage.getItem(storageKey) as ThemeMode | null;
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemeModeState(savedTheme);
      }
      const savedFont = localStorage.getItem(FONT_STORAGE_KEY) as AppFontMode | null;
      if (savedFont === 'normal' || savedFont === 'bold' || savedFont === 'latex-premium') {
        setFontModeState(savedFont);
      }
    };
    window.addEventListener('cbt_settings_changed', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('cbt_settings_changed', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, [storageKey]);

  const value: ThemeProviderState = {
    theme: resolvedTheme,
    themeMode,
    setTheme: (nextMode: ThemeMode) => {
      localStorage.setItem(storageKey, nextMode);
      setThemeModeState(nextMode);
    },
    fontMode,
    setFontMode: (nextFont: AppFontMode) => {
      localStorage.setItem(FONT_STORAGE_KEY, nextFont);
      setFontModeState(nextFont);
      window.dispatchEvent(new Event('cbt_settings_changed'));
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');

  return context;
};
