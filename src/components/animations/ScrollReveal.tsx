"use client";

import type { ReactNode } from "react";

import { motion } from "motion/react";

import { animationConfig } from "@/config/site";

/* =========================================
   SCROLL REVEAL
   Reveals content once when it enters the
   viewport with a gentle 3D swing (14deg, 44px).

   Reduced motion and no-JavaScript handling are
   described in FadeIn.tsx.
========================================= */

export interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Delay in seconds. */
  delay?: number;
  /** Index used to stagger items in a list or grid. */
  index?: number;
  as?: "div" | "section" | "li" | "article";
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  index = 0,
  as = "div",
}: ScrollRevealProps) {
  if (!animationConfig.enabled) {
    const Tag = as;

    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = motion[as];

  // Cap the stagger so long lists do not feel slow.
  const staggerDelay =
    Math.min(index, 6) * animationConfig.staggerDelay;

  return (
    <MotionTag
      data-animate=""
      className={className}
      // 3D entrance: content swings up from a slight
      // backward tilt. Reduced motion keeps the fade only.
      initial={{ opacity: 0, y: 44, rotateX: 14, transformPerspective: 1200 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1200 }}
      // "some" (not a fraction): content taller than the
      // viewport could otherwise never reach the threshold
      // and would stay hidden on small screens.
      viewport={{
        once: animationConfig.viewport.once,
        amount: "some",
        margin: "0px 0px -8% 0px",
      }}
      transition={{
        duration: 0.9,
        delay: delay + staggerDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </MotionTag>
  );
}
