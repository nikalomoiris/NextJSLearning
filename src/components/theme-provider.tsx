"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { UiTheme } from "@/components/ui-patterns/theme";

const THEME_STORAGE_KEY = "ui-theme";
const THEME_COOKIE_NAME = "ui-theme";

type ThemeContextValue = {
  theme: UiTheme;
  setTheme: (theme: UiTheme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isUiTheme(value: string): value is UiTheme {
  return value === "sky" || value === "sunset" || value === "dark";
}

const themeOrder: UiTheme[] = ["sky", "sunset", "dark"];

type ThemeProviderProps = {
  initialTheme?: UiTheme;
  children: React.ReactNode;
};

export function ThemeProvider({
  initialTheme = "sky",
  children,
}: Readonly<ThemeProviderProps>) {
  const [theme, setTheme] = useState<UiTheme>(() => {
    if (globalThis.window === undefined) {
      return initialTheme;
    }

    const storedTheme = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme && isUiTheme(storedTheme) ? storedTheme : initialTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    globalThis.localStorage.setItem(THEME_STORAGE_KEY, theme);
    document.cookie = `${THEME_COOKIE_NAME}=${theme}; path=/; max-age=31536000; samesite=lax`;
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme: () =>
        setTheme((current) => {
          const currentIndex = themeOrder.indexOf(current);
          const nextIndex = (currentIndex + 1) % themeOrder.length;
          return themeOrder[nextIndex];
        }),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}
