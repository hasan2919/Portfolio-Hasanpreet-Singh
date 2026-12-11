import type { CSSProperties, ReactNode } from "react";

import { animationConfig } from "@/config/site";

/* =========================================
   FADE IN
   Entrance animation that runs on first paint.

   Pure CSS (.fade-in in globals.css): the content
   is server-rendered and starts animating as soon
   as it paints, without waiting for JavaScript.
   This keeps headings and descriptions out of the
   critical path (LCP). Reduced motion: no
   animation at all.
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
  const Tag = as;

  if (!animationConfig.enabled) {
    return <Tag className={className}>{children}</Tag>;
  }

  const offset = offsets[direction];
  const style = {
    "--fade-x": `${offset.x}px`,
    "--fade-y": `${offset.y}px`,
    "--fade-duration": `${duration}s`,
    "--fade-delay": `${delay}s`,
  } as CSSProperties;

  return (
    <Tag className={className ? `fade-in ${className}` : "fade-in"} style={style}>
      {children}
    </Tag>
  );
}
