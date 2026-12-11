"use client";

import type { ReactNode } from "react";

import { ThemeProvider as NextThemesProvider } from "next-themes";

import { themeConfig } from "@/config/site";

/* =========================================
   THEME PROVIDER CONFIGURATION
========================================= */

// next-themes adds "system" automatically when
// enableSystem is true, so only concrete themes
// are passed through the themes prop.
const concreteThemes = themeConfig.supportedThemes.filter(
  (theme) => theme !== "system"
);

const systemThemeEnabled =
  themeConfig.enableSystem &&
  themeConfig.supportedThemes.includes("system");

// A "system" default is only valid when system
// detection is enabled.
const defaultTheme =
  themeConfig.defaultTheme === "system" &&
  !systemThemeEnabled
    ? "light"
    : themeConfig.defaultTheme;

// When theme switching is disabled, a concrete
// default theme is forced. A "system" default
// keeps following the operating system preference.
const forcedTheme =
  themeConfig.enableThemeSwitching ||
  defaultTheme === "system"
    ? undefined
    : defaultTheme;

/* =========================================
   THEME PROVIDER
========================================= */

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={concreteThemes}
      defaultTheme={defaultTheme}
      enableSystem={systemThemeEnabled}
      enableColorScheme
      storageKey={themeConfig.storageKey}
      disableTransitionOnChange={
        themeConfig.disableTransitionOnChange
      }
      forcedTheme={forcedTheme}
    >
      {children}
    </NextThemesProvider>
  );
}
