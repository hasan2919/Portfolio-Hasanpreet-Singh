"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

import type { PuppyScene } from "@/components/puppy/createPuppyScene";
import { PuppyViewer } from "@/components/puppy/PuppyViewer";
import { cn } from "@/lib/utils";

/* =========================================
   PUPPY BUDDY
   A 3D puppy whose head and eyes follow the
   pointer. three.js is loaded only when the
   puppy is about to scroll into view, and the
   render loop runs only while it is visible.
   Drag sideways to spin it 360°; click (or
   Enter / Space) to open the full-screen 3D
   model viewer.
========================================= */

export function PuppyBuddy({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PuppyScene | null>(null);
  const [ready, setReady] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const drag = useRef<{ id: number; x: number; lastX: number; moved: number } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let puppy: PuppyScene | null = null;
    let visible = false;
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const point = (clientX: number, clientY: number) => {
      if (!puppy) return;
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.35;
      // Normalise so the puppy turns fully at about half a screen away.
      const x = (clientX - cx) / (window.innerWidth * 0.45);
      const y = (clientY - cy) / (window.innerHeight * 0.45);
      puppy.lookAt(x, y);
    };

    const onPointerMove = (event: PointerEvent) => point(event.clientX, event.clientY);

    const load = async () => {
      const { createPuppyScene } = await import("@/components/puppy/createPuppyScene");
      if (cancelled) return;
      try {
        puppy = createPuppyScene(canvas, { reducedMotion: reduce.matches });
        sceneRef.current = puppy;
      } catch {
        return; // WebGL unavailable: the space stays empty.
      }
      const rect = wrap.getBoundingClientRect();
      puppy.resize(rect.width, rect.height);
      puppy.lookAt(0, 0.2);
      if (visible) puppy.start();
      setReady(true);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !puppy) void load();
        if (visible) puppy?.start();
        else puppy?.stop();
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(wrap);

    const resizeObserver = new ResizeObserver(([entry]) => {
      puppy?.resize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(wrap);

    const onMotionChange = () => puppy?.setReducedMotion(reduce.matches);
    reduce.addEventListener("change", onMotionChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerMove, { passive: true });

    return () => {
      cancelled = true;
      observer.disconnect();
      resizeObserver.disconnect();
      reduce.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      puppy?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Pause the footer scene while the viewer has its own.
  useEffect(() => {
    if (viewerOpen) sceneRef.current?.stop();
    else if (wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) sceneRef.current?.start();
    }
  }, [viewerOpen]);

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, lastX: event.clientX, moved: 0 };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    const dx = event.clientX - state.lastX;
    state.lastX = event.clientX;
    state.moved = Math.max(state.moved, Math.abs(event.clientX - state.x));
    if (state.moved > 4) {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      sceneRef.current?.spin(dx);
    }
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const state = drag.current;
    drag.current = null;
    if (!state || state.id !== event.pointerId) return;
    // A press without a drag is a click.
    if (state.moved <= 4) setViewerOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Ignore keys bubbling up from the viewer (rendered in a portal).
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setViewerOpen(true);
    }
  };

  return (
    <div
      ref={wrapRef}
      data-puppy=""
      role="button"
      tabIndex={0}
      aria-label="Open the puppy in a full-screen 3D model viewer"
      aria-haspopup="dialog"
      onKeyDown={onKeyDown}
      className={cn(
        "group relative rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        onPointerEnter={() => sceneRef.current?.setHappy(true)}
        onPointerLeave={() => sceneRef.current?.setHappy(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        className={cn(
          "block size-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing",
          ready ? "opacity-100" : "opacity-0"
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-1 text-center font-mono text-[0.62rem] tracking-[0.18em] text-muted uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        Drag · Click for 3D
      </span>
      {viewerOpen ? <PuppyViewer onClose={() => setViewerOpen(false)} /> : null}
    </div>
  );
}

