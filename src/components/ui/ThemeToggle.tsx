"use client";

import {
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";

import { useTheme } from "next-themes";
import {
  Monitor,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";

import { themeConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { ThemeMode } from "@/types";

/* =========================================
   THEME OPTIONS
========================================= */

interface ThemeOption {
  value: ThemeMode;
  label: string;
  Icon: LucideIcon;
}

const allThemeOptions: ThemeOption[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

const themeOptions = allThemeOptions.filter((option) =>
  themeConfig.supportedThemes.includes(option.value)
);

/* =========================================
   HYDRATION STATE
========================================= */

// false on the server and during hydration,
// true afterwards, without setState in an effect.
const subscribeToNothing = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );
}

/* =========================================
   THEME TOGGLE
========================================= */

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Accessible light / dark / system selector.
 *
 * Uses the radio group pattern: Tab moves into the
 * group, arrow keys (and Home / End) change the
 * selected theme.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const isHydrated = useIsHydrated();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (!themeConfig.enableThemeSwitching) {
    return null;
  }

  // Before hydration the stored preference is unknown,
  // so no option is marked as selected.
  const selectedTheme = isHydrated
    ? (theme ?? themeConfig.defaultTheme)
    : undefined;

  const selectedIndex = themeOptions.findIndex(
    (option) => option.value === selectedTheme
  );

  const focusableIndex = selectedIndex === -1 ? 0 : selectedIndex;

  const selectAt = (index: number) => {
    const option = themeOptions[index];

    if (!option) {
      return;
    }

    setTheme(option.value);
    buttonRefs.current[index]?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const lastIndex = themeOptions.length - 1;

    let nextIndex: number | undefined;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectAt(nextIndex);
  };

  const appliedLabel =
    isHydrated && resolvedTheme
      ? ` (currently ${resolvedTheme})`
      : "";

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      data-hydrated={isHydrated ? "true" : "false"}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-full border border-border bg-surface p-1 shadow-card",
        className
      )}
    >
      {themeOptions.map(({ value, label, Icon }, index) => {
        const isSelected = value === selectedTheme;

        const accessibleLabel =
          value === "system"
            ? `${label} theme${appliedLabel}`
            : `${label} theme`;

        return (
          <button
            key={value}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={accessibleLabel}
            title={accessibleLabel}
            tabIndex={index === focusableIndex ? 0 : -1}
            disabled={!isHydrated}
            onClick={() => selectAt(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full transition-colors duration-200 ease-out-soft",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              "disabled:cursor-default",
              isSelected
                ? "bg-surface-elevated text-foreground shadow-card"
                : "text-muted hover:text-foreground"
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
