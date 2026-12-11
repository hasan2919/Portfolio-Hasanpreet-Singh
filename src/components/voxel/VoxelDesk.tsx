"use client";

import { useEffect, useRef, useState } from "react";

import { useTheme } from "next-themes";

import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

import type { FrameInfo, VoxelRenderer, VoxelTheme } from "./createVoxelRenderer";

/* =========================================
   VOXEL DESK
   Decorative three.js voxel workspace.

   - three.js is loaded lazily after hydration, so it
     is not part of the initial page JavaScript.
   - Scroll progress is pushed in through `subscribe`
     (no React re-render per scroll event).
   - Follows the light / dark theme.
   - Reduced motion: built instantly, no camera motion.
   - Without WebGL a soft static shape is shown.
   Hidden from assistive technology (aria-hidden).
========================================= */

export type ProgressListener = (progress: number) => void;

export interface VoxelDeskProps {
  /** Registers a scroll-progress listener; returns an unsubscribe function. */
  subscribe?: (listener: ProgressListener) => () => void;
  /** Receives the monitor screen position after each frame. */
  onFrame?: (info: FrameInfo) => void;
  /** Fraction of the canvas above the desk at rest (see renderer). */
  regionTop?: () => number;
  /** Signed fraction of the canvas width kept for text (see renderer). */
  regionText?: () => number;
  /** Fraction of the canvas height kept free below the desk (see renderer). */
  regionBottom?: () => number;
  className?: string;
}

export function VoxelDesk({ subscribe, onFrame, regionTop, regionText, regionBottom, className }: VoxelDeskProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<VoxelRenderer | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const { resolvedTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  const theme: VoxelTheme = resolvedTheme === "dark" ? "dark" : "light";
  const themeRef = useRef<VoxelTheme>(theme);
  const onFrameRef = useRef(onFrame);
  const regionTopRef = useRef(regionTop);
  const regionTextRef = useRef(regionText);
  const regionBottomRef = useRef(regionBottom);

  useEffect(() => {
    onFrameRef.current = onFrame;
    regionTopRef.current = regionTop;
    regionTextRef.current = regionText;
    regionBottomRef.current = regionBottom;
  }, [onFrame, regionTop, regionText, regionBottom]);

  // Keep the latest theme available to the async renderer setup,
  // and update the scene without recreating it.
  useEffect(() => {
    themeRef.current = theme;
    rendererRef.current?.setTheme(theme);
  }, [theme]);

  // Create the renderer (re-created if reduced motion changes).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let renderer: VoxelRenderer | null = null;
    let unsubscribe: (() => void) | undefined;
    let resizeObserver: ResizeObserver | undefined;

    // Wait until the browser is idle after the first paint, so building
    // the 3D scene never delays the hero text or first interaction.
    const whenIdle = () =>
      new Promise<void>((resolve) => {
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(() => resolve(), { timeout: 1200 });
        } else {
          setTimeout(resolve, 200);
        }
      });

    Promise.all([import("./createVoxelRenderer"), whenIdle()])
      .then(([{ createVoxelRenderer }]) => {
        if (cancelled) return;

        try {
          renderer = createVoxelRenderer(canvas, {
            theme: themeRef.current,
            reducedMotion,
            onFrame: (info) => onFrameRef.current?.(info),
            regionTop: () => regionTopRef.current?.() ?? 0,
            regionText: () => regionTextRef.current?.() ?? 0,
            regionBottom: () => regionBottomRef.current?.() ?? 0,
          });
        } catch {
          setFailed(true);
          return;
        }

        rendererRef.current = renderer;
        unsubscribe = subscribe?.((progress) => renderer?.setProgress(progress));

        resizeObserver = new ResizeObserver(() => renderer?.resize());
        resizeObserver.observe(canvas);

        // Fade the canvas in once the first frame is drawn.
        void renderer.start().then(() => {
          if (!cancelled) setReady(true);
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
      resizeObserver?.disconnect();
      renderer?.dispose();
      rendererRef.current = null;
    };
  }, [reducedMotion, subscribe]);

  return (
    <div aria-hidden="true" className={cn("relative", className)}>
      {failed ? (
        <div className="absolute inset-x-[15%] top-[20%] bottom-[10%] rounded-[40%] bg-[radial-gradient(ellipse_at_center,rgb(var(--spot)/0.18),transparent_70%)]" />
      ) : (
        <canvas
          ref={canvasRef}
          className={cn(
            "block size-full transition-opacity duration-700 ease-out-soft",
            ready ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}
