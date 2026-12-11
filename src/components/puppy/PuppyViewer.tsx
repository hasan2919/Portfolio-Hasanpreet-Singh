"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import type { PuppyScene, PuppyStats } from "@/components/puppy/createPuppyScene";
import { cn } from "@/lib/utils";

/* =========================================
   PUPPY VIEWER
   Full-screen 3D model viewer for the footer
   puppy: orbit (drag), zoom (wheel / pinch),
   auto-rotate, wireframe and reset. Modal dialog
   with focus trap, Escape to close, scroll lock
   and focus restoration.
========================================= */

const FOCUSABLE = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PuppyViewer({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<PuppyScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stats, setStats] = useState<PuppyStats | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);

  // Scroll lock, initial focus and focus restoration.
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    closeRef.current?.focus();
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = "";
      previousFocus?.focus();
    };
  }, []);

  // three.js scene.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let scene: PuppyScene | null = null;
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const load = async () => {
      const { createPuppyScene } = await import("@/components/puppy/createPuppyScene");
      if (cancelled) return;
      try {
        scene = createPuppyScene(canvas, { reducedMotion: reduce.matches, mode: "viewer" });
      } catch {
        setFailed(true);
        return;
      }
      sceneRef.current = scene;
      const rect = stage.getBoundingClientRect();
      scene.resize(rect.width, rect.height);
      scene.start();
      setStats(scene.stats());
      setAutoRotate(!reduce.matches);
      setReady(true);
    };
    void load();

    const resizeObserver = new ResizeObserver(([entry]) => {
      scene?.resize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(stage);

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const toggleWireframe = () => {
    const next = !wireframe;
    setWireframe(next);
    sceneRef.current?.setWireframe(next);
  };

  const toggleAutoRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    sceneRef.current?.setAutoRotate(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const control =
    "inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 font-mono text-xs tracking-wide text-white/85 uppercase backdrop-blur transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8a33]";

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="puppy-viewer-title"
      data-lenis-prevent=""
      onKeyDown={handleKeyDown}
      className="puppy-viewer fixed inset-0 z-[100] overflow-hidden bg-[#0b0814] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(122,39,248,0.28),transparent_70%),radial-gradient(40%_35%_at_50%_80%,rgba(255,138,51,0.14),transparent_70%)]"
      />

      {/* Stage */}
      <div ref={stageRef} className="absolute inset-0">
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D model of a cartoon puppy. Drag to rotate, scroll or pinch to zoom."
          role="img"
          className={cn(
            "block size-full cursor-grab touch-none transition-opacity duration-700 active:cursor-grabbing",
            ready ? "opacity-100" : "opacity-0"
          )}
        />
        {!ready ? (
          <p className="absolute inset-0 grid place-items-center font-mono text-xs tracking-[0.2em] text-white/50 uppercase">
            {failed ? "3D isn't available in this browser" : "Loading model…"}
          </p>
        ) : null}
      </div>

      {/* Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 sm:p-8">
        <div>
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-[#ffa15c] uppercase">3D model · three.js</p>
          <h2 id="puppy-viewer-title" className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Footer puppy
          </h2>
          <p className="mt-1 max-w-xs text-sm text-white/60">
            Modelled in code from primitive shapes, with real-time lighting and animation.
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className={cn(control, "pointer-events-auto size-11 justify-center px-0")}
          aria-label="Close 3D viewer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      {stats ? (
        <dl className="pointer-events-none absolute top-1/2 right-5 hidden -translate-y-1/2 gap-4 font-mono text-xs sm:right-8 md:grid">
          {(
            [
              ["meshes", stats.meshes],
              ["triangles", stats.triangles],
              ["vertices", stats.vertices],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="border-l border-[#ff8a33]/60 pl-3">
              <dt className="tracking-[0.18em] text-white/45 uppercase">{label}</dt>
              <dd className="mt-0.5 text-lg text-white tabular-nums">{value.toLocaleString("en-US")}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 sm:p-8">
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={toggleAutoRotate} aria-pressed={autoRotate} className={cn(control, autoRotate && "border-[#ff8a33]/70 text-[#ffa15c]")}>
            Auto-rotate
          </button>
          <button type="button" onClick={toggleWireframe} aria-pressed={wireframe} className={cn(control, wireframe && "border-[#ff8a33]/70 text-[#ffa15c]")}>
            Wireframe
          </button>
          <button type="button" onClick={() => sceneRef.current?.resetView()} className={control}>
            Reset view
          </button>
        </div>
        <p className="font-mono text-[0.68rem] tracking-[0.18em] text-white/45 uppercase">
          Drag to rotate · Scroll or pinch to zoom · Esc to close
        </p>
      </div>
    </div>,
    document.body
  );
}
