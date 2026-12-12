"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { animationConfig } from "@/config/site";

/* =========================================
   SCROLL REVEAL
   Reveals content once when it enters the
   viewport with a gentle 3D swing (14deg, 44px).

   Lightweight on purpose: one IntersectionObserver
   is shared by every instance and the animation is
   a CSS transition ([data-reveal] in globals.css),
   so it runs on the compositor instead of in
   JavaScript on every frame.

   - prefers-reduced-motion: fade only, no movement.
   - No JavaScript / print: content is always visible
     (the [data-animate] overrides).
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

let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;

          if (entry.isIntersecting) {
            element.dataset.revealed = "";

            if (animationConfig.viewport.once) {
              sharedObserver?.unobserve(element);
            }
          } else if (!animationConfig.viewport.once) {
            delete element.dataset.revealed;
          }
        }
      },
      // Any visible part counts: content taller than the
      // viewport must still be revealed on small screens.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 }
    );
  }

  return sharedObserver;
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  index = 0,
  as = "div",
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || !animationConfig.enabled) {
      return;
    }

    const observer = getObserver();
    observer.observe(element);

    return () => observer.unobserve(element);
  }, []);

  const Tag = as;

  if (!animationConfig.enabled) {
    return <Tag className={className}>{children}</Tag>;
  }

  // Cap the stagger so long lists do not feel slow.
  const staggerDelay = Math.min(index, 6) * animationConfig.staggerDelay;
  const style = {
    "--reveal-delay": `${delay + staggerDelay}s`,
  } as CSSProperties;

  return (
    <Tag
      // The union of intrinsic element refs is not assignable to
      // a single element type; every option is an HTMLElement.
      ref={ref as React.Ref<never>}
      data-animate=""
      data-reveal=""
      className={className}
      style={style}
    >
      {children}
    </Tag>
  );
}
