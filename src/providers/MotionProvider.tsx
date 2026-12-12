"use client";

import type { ReactNode } from "react";

import { MotionConfig } from "motion/react";

/* =========================================
   MOTION PROVIDER
   Only the homepage uses the motion library, so
   it is configured there instead of globally and
   other pages do not download it.
   reducedMotion="user" makes every motion
   component respect prefers-reduced-motion.
========================================= */

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
