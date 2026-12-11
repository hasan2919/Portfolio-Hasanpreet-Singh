"use client";

import { useEffect, useRef } from "react";

/* =========================================
   CUSTOM CURSOR
   A precise dot plus a trailing "liquid glass"
   ring. Over links and buttons the ring grows and
   shows an arrow.

   - Only on devices with a fine, hovering pointer
     (mouse / trackpad). Touch is unaffected.
   - Text fields keep the native text cursor.
   - prefers-reduced-motion: the ring follows
     without trailing.
   - The liquid refraction uses an SVG backdrop
     filter (Chromium); other browsers show a
     frosted ring.
   Purely decorative (aria-hidden).
========================================= */

const INTERACTIVE =
  'a[href], button:not(:disabled), [role="button"], [role="radio"], select, summary, label[for]';
const TEXT_FIELDS =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

const BASE_SCALE = 0.46;
const HOVER_SCALE = 0.74;
const PRESS_FACTOR = 0.85;

export function CustomCursor() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    if (!finePointer.matches) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;

    if (!dot || !ring) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let scale = BASE_SCALE;
    let targetScale = BASE_SCALE;
    let pressed = false;
    let visible = false;
    let frame = 0;

    const setVisible = (value: boolean) => {
      if (visible === value) {
        return;
      }

      visible = value;
      dot.style.opacity = value ? "1" : "0";
      ring.style.opacity = value ? "1" : "0";
    };

    const render = () => {
      const follow = reducedMotion ? 1 : 0.17;
      ringPos.x += (mouse.x - ringPos.x) * follow;
      ringPos.y += (mouse.y - ringPos.y) * follow;
      const goal = targetScale * (pressed ? PRESS_FACTOR : 1);
      scale += (goal - scale) * (reducedMotion ? 1 : 0.18);

      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${scale})`;

      // Stop once the ring has caught up; movement,
      // presses and hover changes start the loop again.
      const settled =
        Math.abs(mouse.x - ringPos.x) < 0.1 &&
        Math.abs(mouse.y - ringPos.y) < 0.1 &&
        Math.abs(goal - scale) < 0.001;

      frame = settled ? 0 : requestAnimationFrame(render);
    };

    const wake = () => {
      if (!frame) {
        frame = requestAnimationFrame(render);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      mouse.x = event.clientX;
      mouse.y = event.clientY;

      if (!visible) {
        ringPos.x = mouse.x;
        ringPos.y = mouse.y;
      }

      const target = event.target as Element | null;
      const overText = Boolean(target?.closest?.(TEXT_FIELDS));
      const overInteractive = !overText && Boolean(target?.closest?.(INTERACTIVE));

      setVisible(!overText);
      targetScale = overInteractive ? HOVER_SCALE : BASE_SCALE;
      ring.dataset.state = overInteractive ? "link" : "idle";
      dot.dataset.state = overInteractive ? "link" : "idle";
      wake();
    };

    const handleDown = () => {
      pressed = true;
      wake();
    };
    const handleUp = () => {
      pressed = false;
      wake();
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    wake();

    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="custom-cursor print:hidden">
      {/* Liquid refraction filter used by the ring. */}
      <svg width="0" height="0" className="absolute">
        <filter id="cursor-liquid" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <span ref={ringRef} className="cursor-ring" data-state="idle">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      </span>
      <span ref={dotRef} className="cursor-dot" data-state="idle" />
    </div>
  );
}
