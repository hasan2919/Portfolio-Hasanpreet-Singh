"use client";

import {
  useRef,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

import { cn } from "@/lib/utils";

/* =========================================
   TILT 3D
   Pointer-driven 3D tilt with a soft glare.
   Children marked with data-depth="<px>" can use
   the `depth-layer` utility to float above the
   surface (preserve-3d).

   - Only reacts to mouse / pen (touch scrolling
     is never hijacked).
   - prefers-reduced-motion: no tilt.
========================================= */

const subscribeToNothing = () => () => {};

function useFinePointer(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false
  );
}

export interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees. */
  max?: number;
  /** Show a moving light glare. */
  glare?: boolean;
}

export function Tilt3D({
  children,
  className,
  max = 8,
  glare = true,
}: Tilt3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const enabled = finePointer && !reduceMotion;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const glareX = useTransform(px, [0, 1], [0, 100]);
  const glareY = useTransform(py, [0, 1], [0, 100]);
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 25 });
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.18), transparent 55%)`;

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType === "touch" || !ref.current) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
    glareOpacity.set(1);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <div
      className={cn("[perspective:1100px]", className)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <motion.div
        ref={ref}
        className="relative h-full [transform-style:preserve-3d]"
        style={enabled ? { rotateX, rotateY } : undefined}
      >
        {children}
        {glare && enabled ? (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] mix-blend-soft-light"
            style={{ background: glareBackground, opacity: glareOpacity }}
          />
        ) : null}
      </motion.div>
    </div>
  );
}
