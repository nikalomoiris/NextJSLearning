"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { UiTheme } from "@/components/ui-patterns/theme";

const THEME_STORAGE_KEY = "ui-theme";
const THEME_MODE_COOKIE_NAME = "ui-theme";
const THEME_RESOLVED_COOKIE_NAME = "ui-theme-resolved";

export type ThemeMode = "sky" | "sunset" | "auto";

type ThemeContextValue = {
  mode: ThemeMode;
  theme: UiTheme;
  setTheme: (theme: UiTheme) => void;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isUiTheme(value: string): value is UiTheme {
  return value === "sky" || value === "sunset" || value === "dark";
}

function isThemeMode(value: string): value is ThemeMode {
  return value === "sky" || value === "sunset" || value === "auto";
}

const themeModeOrder: ThemeMode[] = ["sky", "sunset", "auto"];

type ThemeProviderProps = {
  initialTheme?: UiTheme;
  initialThemeMode?: ThemeMode;
  children: React.ReactNode;
};

function normalizeHours(value: number) {
  const result = value % 24;
  return result < 0 ? result + 24 : result;
}

function getTimeFromLocalHours(date: Date, localHours: number) {
  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return new Date(midnight.getTime() + normalizeHours(localHours) * 60 * 60 * 1000);
}

function calculateSunTime(
  date: Date,
  latitude: number,
  longitude: number,
  isSunrise: boolean,
) {
  const zenith = 90.833;
  const dayOfYear = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 0)) /
      86400000,
  );

  const lngHour = longitude / 15;
  const approximateTime = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
  const meanAnomaly = 0.9856 * approximateTime - 3.289;

  let trueLongitude =
    meanAnomaly +
    1.916 * Math.sin((meanAnomaly * Math.PI) / 180) +
    0.02 * Math.sin((2 * meanAnomaly * Math.PI) / 180) +
    282.634;
  trueLongitude = ((trueLongitude % 360) + 360) % 360;

  let rightAscension = (Math.atan(0.91764 * Math.tan((trueLongitude * Math.PI) / 180)) * 180) / Math.PI;
  rightAscension = ((rightAscension % 360) + 360) % 360;

  const longitudeQuadrant = Math.floor(trueLongitude / 90) * 90;
  const rightAscensionQuadrant = Math.floor(rightAscension / 90) * 90;
  rightAscension = (rightAscension + (longitudeQuadrant - rightAscensionQuadrant)) / 15;

  const sinDeclination = 0.39782 * Math.sin((trueLongitude * Math.PI) / 180);
  const cosDeclination = Math.cos(Math.asin(sinDeclination));
  const cosHourAngle =
    (Math.cos((zenith * Math.PI) / 180) -
      sinDeclination * Math.sin((latitude * Math.PI) / 180)) /
    (cosDeclination * Math.cos((latitude * Math.PI) / 180));

  if (cosHourAngle > 1 || cosHourAngle < -1) {
    return null;
  }

  const hourAngleDegrees = isSunrise
    ? 360 - (Math.acos(cosHourAngle) * 180) / Math.PI
    : (Math.acos(cosHourAngle) * 180) / Math.PI;
  const hourAngle = hourAngleDegrees / 15;

  const localMeanTime = hourAngle + rightAscension - 0.06571 * approximateTime - 6.622;
  const universalTime = normalizeHours(localMeanTime - lngHour);
  const timezoneOffsetHours = -date.getTimezoneOffset() / 60;

  return getTimeFromLocalHours(date, universalTime + timezoneOffsetHours);
}

function getThemeByClock(date: Date): UiTheme {
  const hour = date.getHours();
  return hour >= 6 && hour < 18 ? "sky" : "sunset";
}

function getThemeBySunriseSunset(date: Date, latitude: number, longitude: number): UiTheme {
  const sunrise = calculateSunTime(date, latitude, longitude, true);
  const sunset = calculateSunTime(date, latitude, longitude, false);

  if (!sunrise || !sunset) {
    return getThemeByClock(date);
  }

  return date >= sunrise && date < sunset ? "sky" : "sunset";
}

export function ThemeProvider({
  initialTheme = "sky",
  initialThemeMode = "auto",
  children,
}: Readonly<ThemeProviderProps>) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (globalThis.window === undefined) {
      return initialThemeMode;
    }

    const storedMode = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
    if (!storedMode) {
      return initialThemeMode;
    }

    if (isThemeMode(storedMode)) {
      return storedMode;
    }

    return storedMode === "dark" ? "auto" : initialThemeMode;
  });

  const [theme, setThemeState] = useState<UiTheme>(() => {
    if (globalThis.window === undefined) {
      return initialTheme;
    }

    const storedTheme = globalThis.localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme && isUiTheme(storedTheme) ? storedTheme : initialTheme;
  });

  useEffect(() => {
    if (mode !== "auto") {
      return;
    }

    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    function applyTheme(nextTheme: UiTheme) {
      if (!cancelled) {
        setThemeState(nextTheme);
      }
    }

    function scheduleClockFallback() {
      fallbackTimer = setTimeout(() => {
        applyTheme(getThemeByClock(new Date()));
      }, 0);
    }

    if (!globalThis.navigator.geolocation) {
      scheduleClockFallback();
      return;
    }

    globalThis.navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextTheme = getThemeBySunriseSunset(
          new Date(),
          position.coords.latitude,
          position.coords.longitude,
        );
        applyTheme(nextTheme);
      },
      () => {
        scheduleClockFallback();
      },
      {
        enableHighAccuracy: false,
        maximumAge: 30 * 60 * 1000,
        timeout: 5000,
      },
    );

    return () => {
      cancelled = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
    };
  }, [mode]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    globalThis.localStorage.setItem(THEME_STORAGE_KEY, mode);
    document.cookie = `${THEME_MODE_COOKIE_NAME}=${mode}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `${THEME_RESOLVED_COOKIE_NAME}=${theme}; path=/; max-age=31536000; samesite=lax`;
  }, [mode, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      theme,
      setTheme: (nextTheme) => {
        setMode(nextTheme === "sky" || nextTheme === "sunset" ? nextTheme : "auto");
        setThemeState(nextTheme);
      },
      setMode: (nextMode) => {
        setMode(nextMode);
        if (nextMode !== "auto") {
          setThemeState(nextMode);
        }
      },
      toggleTheme: () => {
        const currentIndex = themeModeOrder.indexOf(mode);
        const nextIndex = (currentIndex + 1) % themeModeOrder.length;
        const nextMode = themeModeOrder[nextIndex];

        setMode(nextMode);
        if (nextMode !== "auto") {
          setThemeState(nextMode);
        }
      },
    }),
    [mode, theme],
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
