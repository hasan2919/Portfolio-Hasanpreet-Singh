"use client";

import type { ReactNode } from "react";

import { MotionConfig } from "motion/react";

import { CustomCursor } from "@/components/ui/CustomCursor";
import { SmoothScroll } from "@/providers/SmoothScroll";
import { ThemeProvider } from "@/providers/ThemeProvider";

/* =========================================
   APP PROVIDERS
   reducedMotion="user" makes every motion
   component respect prefers-reduced-motion.
========================================= */

export function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <SmoothScroll />
        {children}
        <CustomCursor />
      </MotionConfig>
    </ThemeProvider>
  );
}
