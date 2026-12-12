"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================
   TILT 3D
   Pointer-driven 3D tilt with a soft glare.
   Children marked with data-depth="<px>" can use
   the `depth-layer` utility to float above the
   surface (preserve-3d).

   Pointer moves only write two CSS variables (at
   most once per frame); the rotation and glare are
   CSS, eased by a short transition.

   - Only reacts to mouse / pen (touch scrolling
     is never hijacked).
   - prefers-reduced-motion: no tilt.
========================================= */

const subscribeToNothing = () => () => {};

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function useTiltEnabled(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.matchMedia(QUERY).matches,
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
  const frame = useRef(0);
  const enabled = useTiltEnabled();

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const write = (x: number, y: number, active: boolean) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const element = ref.current;

      if (!element) {
        return;
      }

      element.style.setProperty("--tilt-x", x.toFixed(3));
      element.style.setProperty("--tilt-y", y.toFixed(3));
      element.style.setProperty("--tilt-glare", active ? "1" : "0");
    });
  };

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType === "touch" || !ref.current) {
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    write(
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
      true
    );
  };

  const handleLeave = () => {
    if (enabled) {
      write(0.5, 0.5, false);
    }
  };

  const style = enabled
    ? ({
        "--tilt-max": `${max}deg`,
        transform:
          "rotateX(calc((0.5 - var(--tilt-y, 0.5)) * 2 * var(--tilt-max))) rotateY(calc((var(--tilt-x, 0.5) - 0.5) * 2 * var(--tilt-max)))",
        transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      } as CSSProperties)
    : undefined;

  return (
    <div
      className={cn("[perspective:1100px]", className)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={ref} className="relative h-full [transform-style:preserve-3d]" style={style}>
        {children}
        {glare && enabled ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] mix-blend-soft-light transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(circle at calc(var(--tilt-x, 0.5) * 100%) calc(var(--tilt-y, 0.5) * 100%), rgb(255 255 255 / 0.18), transparent 55%)",
              opacity: "var(--tilt-glare, 0)",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
