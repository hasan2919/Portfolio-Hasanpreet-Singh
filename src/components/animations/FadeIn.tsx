"use client";

import type { ReactNode } from "react";

import { motion } from "motion/react";

import { animationConfig } from "@/config/site";

/* =========================================
   FADE IN
   Entrance animation that runs on mount.

   Reduced motion: MotionConfig (reducedMotion =
   "user") in AppProviders disables the movement,
   leaving only a quick opacity change. Without
   JavaScript, a <noscript> rule in the root layout
   forces [data-animate] content to be visible.
========================================= */

type Direction = "up" | "down" | "left" | "right" | "none";

const offsets: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 16 },
  down: { x: 0, y: -16 },
  left: { x: 16, y: 0 },
  right: { x: -16, y: 0 },
  none: { x: 0, y: 0 },
};

export interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: Direction;
  as?: "div" | "section" | "li" | "span";
}

export function FadeIn({
  children,
  className,
  delay = 0,
  duration = animationConfig.duration.slow,
  direction = "up",
  as = "div",
}: FadeInProps) {
  if (!animationConfig.enabled) {
    const Tag = as;

    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = motion[as];
  const offset = offsets[direction];

  return (
    <MotionTag
      data-animate=""
      className={className}
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </MotionTag>
  );
}
