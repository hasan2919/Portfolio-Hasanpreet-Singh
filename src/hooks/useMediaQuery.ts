"use client";

import {
  useCallback,
  useSyncExternalStore,
} from "react";

import { layoutConfig } from "@/config/site";

/* =========================================
   MEDIA QUERY DEFINITIONS
========================================= */

const { tablet, laptop } = layoutConfig.breakpoints;

// The 0.02px offset avoids overlapping ranges at
// fractional viewport widths.
export const mediaQueries = {
  mobile: `(max-width: ${tablet - 0.02}px)`,

  tablet: `(min-width: ${tablet}px) and (max-width: ${laptop - 0.02}px)`,

  desktop: `(min-width: ${laptop}px)`,

  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const;

/* =========================================
   MEDIA QUERY SUBSCRIPTION
========================================= */

function getMediaQueryList(
  query: string
): MediaQueryList | undefined {
  const normalizedQuery = query.trim();

  if (
    !normalizedQuery ||
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return undefined;
  }

  return window.matchMedia(normalizedQuery);
}

export function subscribeToMediaQuery(
  query: string,
  onChange: () => void
): () => void {
  const mediaQueryList = getMediaQueryList(query);

  if (!mediaQueryList) {
    return () => {};
  }

  if (
    typeof mediaQueryList.addEventListener ===
    "function"
  ) {
    mediaQueryList.addEventListener(
      "change",
      onChange
    );

    return () => {
      mediaQueryList.removeEventListener(
        "change",
        onChange
      );
    };
  }

  // Fallback for older Safari versions.
  mediaQueryList.addListener(onChange);

  return () => {
    mediaQueryList.removeListener(onChange);
  };
}

export function getMediaQuerySnapshot(
  query: string
): boolean {
  return getMediaQueryList(query)?.matches ?? false;
}

// Deterministic server snapshot.
//
// The server cannot know the visitor's viewport or
// motion preference, so every query is treated as
// not matching during server rendering and hydration.
// The actual client result may differ and is applied
// immediately after hydration.
function getServerSnapshot(): boolean {
  return false;
}

/* =========================================
   MEDIA QUERY HOOKS
========================================= */

/**
 * Returns whether a CSS media query matches.
 *
 * Use CSS responsive classes for primary layouts.
 * Use this hook only when JavaScript behavior
 * depends on the viewport or user preferences.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) =>
      subscribeToMediaQuery(query, onChange),
    [query]
  );

  const getSnapshot = useCallback(
    () => getMediaQuerySnapshot(query),
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}

/**
 * Returns true when the user prefers reduced motion.
 * During server rendering this returns false, so
 * CSS should also respect prefers-reduced-motion.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(mediaQueries.reducedMotion);
}
