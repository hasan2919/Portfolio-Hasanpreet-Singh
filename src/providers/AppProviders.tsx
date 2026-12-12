"use client";

import type { ReactNode } from "react";

import { CustomCursor } from "@/components/ui/CustomCursor";
import { SmoothScroll } from "@/providers/SmoothScroll";
import { ThemeProvider } from "@/providers/ThemeProvider";

/* =========================================
   APP PROVIDERS
   The motion library is configured only where it
   is used (MotionProvider on the homepage).
========================================= */

export function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ThemeProvider>
      <SmoothScroll />
      {children}
      <CustomCursor />
    </ThemeProvider>
  );
}
