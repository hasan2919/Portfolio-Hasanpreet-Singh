"use client";

import { useEffect, useRef } from "react";

import Lenis from "lenis";
import { usePathname } from "next/navigation";

/* =========================================
   SMOOTH SCROLL
   Momentum scrolling with Lenis.

   - Disabled for prefers-reduced-motion (native
     scrolling is used instead).
   - Touch devices keep native scrolling.
   - Keyboard, anchor links and the skip link keep
     working (anchors are animated by Lenis).
   - Elements with data-lenis-prevent (the mobile
     menu) are excluded.
========================================= */

export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    // Lenis only smooths wheel scrolling; on touch
    // devices it would just keep a frame loop running.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const start = () => {
      if (lenisRef.current || reducedMotion.matches || !finePointer.matches) {
        return;
      }

      lenisRef.current = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1,
        anchors: { offset: -96 },
        autoRaf: true,
      });
    };

    const stop = () => {
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const handleChange = () => {
      if (reducedMotion.matches) {
        stop();
      } else {
        start();
      }
    };

    start();
    reducedMotion.addEventListener("change", handleChange);

    return () => {
      reducedMotion.removeEventListener("change", handleChange);
      stop();
    };
  }, []);

  // Back/Forward navigations restore the previous
  // scroll position, so they must not be reset.
  const fromHistoryRef = useRef(false);

  useEffect(() => {
    const handlePopState = () => {
      fromHistoryRef.current = true;
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // New pages start at the top, without a smooth
  // animation from the previous position.
  useEffect(() => {
    if (fromHistoryRef.current) {
      fromHistoryRef.current = false;
      return;
    }

    if (!window.location.hash) {
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    }
  }, [pathname]);

  return null;
}
