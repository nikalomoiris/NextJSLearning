"use client";

import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextThemeByCurrent = {
    sky: "Sunset",
    sunset: "Dark",
    dark: "Sky",
  } as const;
  const currentThemeLabel = {
    sky: "Sky",
    sunset: "Sunset",
    dark: "Dark",
  } as const;
  const nextLabel = nextThemeByCurrent[theme];
  const currentLabel = currentThemeLabel[theme];

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-full border border-slate-300 bg-white/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 shadow-sm backdrop-blur transition hover:border-slate-400 hover:text-slate-900"
      aria-label={`Switch theme to ${nextLabel}`}
    >
      Theme: {currentLabel}
    </button>
  );
}
