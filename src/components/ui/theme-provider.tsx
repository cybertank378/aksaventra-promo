"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { getBrowserStorageService } from "@/core/storage/browser-storage-service";

export type AppThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "aksaventra_theme_mode";

interface ThemeContextValue {
  readonly theme: AppThemeMode;
  readonly setTheme: (mode: AppThemeMode) => void;
  readonly toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

function applyDocumentTheme(mode: AppThemeMode): void {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.style.colorScheme = mode;
}

export interface ThemeProviderProps {
  readonly children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<AppThemeMode>("light");

  useEffect(() => {
    const stored = getBrowserStorageService().getItem(THEME_STORAGE_KEY);
    const resolved: AppThemeMode = stored === "dark" || stored === "light" ? stored : "light";
    setThemeState(resolved);
    applyDocumentTheme(resolved);
  }, []);

  const setTheme = useCallback((mode: AppThemeMode) => {
    setThemeState(mode);
    applyDocumentTheme(mode);
    getBrowserStorageService().setItem(THEME_STORAGE_KEY, mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((previous) => {
      const next: AppThemeMode = previous === "dark" ? "light" : "dark";
      applyDocumentTheme(next);
      getBrowserStorageService().setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
