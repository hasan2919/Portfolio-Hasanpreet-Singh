"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import type { FrameInfo } from "@/components/voxel/createVoxelRenderer";
import { VoxelDesk, type ProgressListener } from "@/components/voxel/VoxelDesk";
import {
  clamp01,
  diveAt,
  easeInOutCubic,
  fadeAt,
  introAt,
  reelAt,
} from "@/components/voxel/scrollPhases";

/* =========================================
   HOME STAGE
   Pinned opening sequence of the homepage:

   1. Rest: the wordmark masthead across the top,
      the desk centred below it and the core-stack
      row along the bottom.
   2. The masthead scrolls away, the stack row fades
      and the terminal on the monitor types.
   3. The camera pushes straight into the monitor
      (the chair and developer turn see-through).
   4. Head-on, an HTML CRT screen takes over exactly
      on the monitor and grows to fill the viewport.
   5. The CRT session plays on the monitor, then the
      screen fades to black (the pixel statement
      section continues from black).

   Reduced motion / no JavaScript: nothing is pinned,
   the screen is a normal panel below the scene.
========================================= */

export interface HomeStageProps {
  /** Masthead: name, intro statement and actions (contains the h1). */
  masthead: ReactNode;
  /** Row along the bottom of the stage at rest (core stack). */
  footer?: ReactNode;
  /** CRT content: terminal ([data-terminal]) and chapters ([data-reel] with [data-reel-track]; each chapter gets --p). */
  panel: ReactNode;
}

/**
 * Every slide gets an equal share of the reel: it holds, then
 * crossfades to the next (the last one holds until the end).
 */
function reelPosition(reel: number, slides: number) {
  if (slides <= 1) return 0;
  const segment = reel * slides;
  const index = Math.min(slides - 1, Math.floor(segment));
  if (index === slides - 1) return index;
  return index + easeInOutCubic(clamp01((segment - index - 0.7) / 0.3));
}

export function HomeStage({ masthead, footer, panel }: HomeStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const mastheadRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const listeners = useRef(new Set<ProgressListener>());
  const progressRef = useRef(0);
  const frameRef = useRef<FrameInfo | null>(null);
  const reduceRef = useRef(false);

  const subscribe = useCallback((listener: ProgressListener) => {
    listeners.current.add(listener);
    listener(progressRef.current);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  /** Positions the HTML screen over the monitor and drives its content. */
  const layoutScreen = useCallback(() => {
    const sticky = stickyRef.current;
    const desk = deskRef.current;
    const screen = screenRef.current;
    const inner = innerRef.current;
    if (!sticky || !desk || !screen || !inner) return;

    const terminal = screen.querySelector<HTMLElement>("[data-terminal]");
    const reelLayer = screen.querySelector<HTMLElement>("[data-reel]");
    const track = screen.querySelector<HTMLElement>("[data-reel-track]");
    const counter = screen.querySelector<HTMLElement>("[data-reel-counter]");
    const fadeLayer = screen.querySelector<HTMLElement>("[data-crt-fade]");

    if (reduceRef.current) {
      screen.removeAttribute("style");
      inner.removeAttribute("style");
      terminal?.removeAttribute("style");
      reelLayer?.removeAttribute("style");
      track?.removeAttribute("style");
      track?.querySelectorAll<HTMLElement>(":scope > *").forEach((slide) => slide.removeAttribute("style"));
      screen.removeAttribute("data-reel-on");
      fadeLayer?.removeAttribute("style");
      return;
    }

    const progress = progressRef.current;
    const dive = diveAt(progress);
    const vw = sticky.clientWidth;
    const vh = sticky.clientHeight;

    // Monitor screen rectangle in stage coordinates. Without WebGL,
    // grow from the centre instead.
    const frame = frameRef.current;
    const rect = frame
      ? {
          left: desk.offsetLeft + frame.screen.left,
          top: desk.offsetTop + frame.screen.top,
          width: frame.screen.width,
          height: frame.screen.height,
        }
      : {
          left: (vw - vw * dive) / 2,
          top: (vh - vh * dive) / 2,
          width: vw * dive,
          height: vh * dive,
        };

    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const right = Math.min(vw, rect.left + rect.width);
    const bottom = Math.min(vh, rect.top + rect.height);
    const boxWidth = Math.max(0, right - left);
    const boxHeight = Math.max(0, bottom - top);

    const visible = dive > 0.58 && boxWidth > 1 && boxHeight > 1;
    const fill = clamp01((dive - 0.88) / 0.12);

    Object.assign(screen.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${boxWidth}px`,
      height: `${boxHeight}px`,
      right: "auto",
      bottom: "auto",
      minHeight: "0",
      // Appear once the camera faces the monitor head-on (see renderer).
      opacity: String(clamp01((dive - 0.6) / 0.12)),
      visibility: visible ? "visible" : "hidden",
      borderRadius: `${(1 - fill) * 18}px`,
    });
    // Old CRT look throughout the stage (scanlines, phosphor glow).
    screen.style.setProperty("--power", "0");

    // Content is laid out at viewport size and scaled to the screen.
    const scale = Math.min(1, Math.max(0.0001, rect.width / vw));
    Object.assign(inner.style, {
      width: `${vw}px`,
      height: `${vh}px`,
      transformOrigin: "0 0",
      transform: `translate(${(boxWidth - vw * scale) / 2}px, ${(boxHeight - vh * scale) / 2}px) scale(${scale})`,
    });

    // Terminal → reel → black.
    // The terminal fades out first, then the reel fades in.
    const reel = reelAt(progress);
    const terminalOut = clamp01(reel * 14);
    const reelIn = clamp01((reel - 0.05) * 12);
    if (terminal) {
      terminal.style.opacity = String(1 - terminalOut);
      terminal.style.visibility = terminalOut >= 1 ? "hidden" : "visible";
    }
    if (track) {
      const slides = Array.from(track.children) as HTMLElement[];
      const position = reelPosition(reel, slides.length);
      // One project at a time: each slide holds, then crossfades.
      slides.forEach((slide, index) => {
        const presence = clamp01(1 - Math.abs(position - index) * 1.6);
        slide.style.opacity = String(presence);
        slide.style.transform = `translate3d(0, ${(1 - presence) * 18}px, 0) scale(${0.985 + presence * 0.015})`;
        slide.style.visibility = presence <= 0.01 ? "hidden" : "visible";
        // Chapter progress: plays through the slide's hold.
        const local = clamp01((reel * slides.length - index) / 0.7);
        slide.style.setProperty("--p", local.toFixed(3));
      });
      if (counter) {
        counter.textContent = `${String(Math.round(position) + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      }
    }
    // Softer CRT effects while the reel plays, so screenshots read clearly.
    screen.toggleAttribute("data-reel-on", reelIn > 0);
    if (reelLayer) {
      reelLayer.style.opacity = String(reelIn);
      reelLayer.style.visibility = reelIn <= 0 ? "hidden" : "visible";
    }
    if (fadeLayer) {
      fadeLayer.style.opacity = String(fadeAt(progress));
    }
  }, []);

  // Share of the stage above the desk at rest (the masthead height).
  const regionTop = useCallback(() => {
    if (reduceRef.current || typeof window === "undefined") return 0;
    const width = window.innerWidth;
    return width >= 1024 ? 0.33 : width >= 640 ? 0.4 : 0.44;
  }, []);

  // Share of the stage below the desk at rest (the core-stack row,
  // plus the navbar offset before the stage pins).
  const regionBottom = useCallback(() => {
    if (reduceRef.current || typeof window === "undefined") return 0;
    return window.innerWidth >= 1024 ? 0.2 : 0.06;
  }, []);

  const handleFrame = useCallback(
    (info: FrameInfo) => {
      frameRef.current = info;
      layoutScreen();
    },
    [layoutScreen]
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      reduceRef.current = reduceMotion.matches;

      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress =
        reduceMotion.matches || travel <= 0 ? 0 : clamp01(-rect.top / travel);

      progressRef.current = progress;
      listeners.current.forEach((listener) => listener(progress));
      layoutScreen();

      if (hintRef.current) {
        hintRef.current.style.opacity = String(clamp01(1 - progress * 12));
      }

      // Masthead scrolls away with the page while the stage is
      // pinned (the reference's collapsing header moment).
      const masthead = mastheadRef.current;
      if (masthead) {
        if (reduceMotion.matches) {
          masthead.removeAttribute("style");
        } else {
          masthead.style.transform = `translate3d(0, ${-Math.max(0, -rect.top)}px, 0)`;
        }
      }

      if (footerRef.current) {
        const opacity = reduceMotion.matches ? 1 : clamp01(1 - introAt(progress) * 1.6);
        footerRef.current.style.opacity = String(opacity);
        footerRef.current.style.visibility = opacity < 0.02 ? "hidden" : "visible";
      }

      if (glowRef.current) {
        glowRef.current.style.opacity = String(clamp01(1 - introAt(progress)));
      }
    };

    // Scroll work only runs while the section is on (or near)
    // the screen; it updates once more when it comes back.
    let onScreen = true;
    const schedule = () => {
      if (onScreen && !frame) frame = requestAnimationFrame(update);
    };
    const visibility = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "200px 0px" }
    );

    update();
    visibility.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    reduceMotion.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduceMotion.removeEventListener("change", schedule);
    };
  }, [layoutScreen]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative h-[560svh] static-layout:h-auto"
    >
      <div
        ref={stickyRef}
        className="crt-host sticky top-0 h-svh overflow-hidden static-layout:static static-layout:h-auto static-layout:overflow-visible"
      >
        {/* Masthead: band across the top. */}
        <div
          ref={mastheadRef}
          className="absolute inset-x-0 top-0 z-10 will-change-transform static-layout:relative static-layout:will-change-auto"
        >
          {masthead}
        </div>

        {/* Soft spotlight behind the desk. */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_42%_at_50%_66%,rgb(var(--spot)/0.16),transparent_72%)] static-layout:hidden"
        />

        <div
          ref={deskRef}
          className="absolute inset-0 static-layout:relative static-layout:inset-auto static-layout:h-[62svh] no-js:hidden"
        >
          <VoxelDesk
            subscribe={subscribe}
            onFrame={handleFrame}
            regionTop={regionTop}
            regionBottom={regionBottom}
            className="size-full"
          />
        </div>

        {/* Core stack row along the bottom (desktop), scroll hint below. */}
        {footer ? (
          <div
            ref={footerRef}
            className="absolute inset-x-0 bottom-[var(--navbar-height)] z-10 hidden lg:block static-layout:relative static-layout:bottom-auto"
          >
            {footer}
          </div>
        ) : null}

        <p
          ref={hintRef}
          aria-hidden="true"
          className="micro-label pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-center justify-center gap-2 text-center text-muted lg:hidden static-layout:hidden"
        >
          <span className="inline-block h-6 w-px bg-gradient-to-b from-transparent to-current motion-safe:animate-pulse" />
          Scroll to explore
        </p>

        {/* The monitor screen: terminal, then the CRT session. */}
        <div
          ref={screenRef}
          data-animate=""
          style={{ opacity: 0, visibility: "hidden" }}
          className="crt-screen absolute inset-x-0 bottom-0 z-20 min-h-[54%] overflow-hidden static-layout:relative static-layout:min-h-0 static-layout:visible! static-layout:opacity-100! static-layout:lg:col-span-2"
        >
          <div ref={innerRef} className="relative z-[1] flex min-h-full flex-col">
            {panel}
          </div>
          {/* Fades the CRT to black at the end of the stage. */}
          <div
            data-crt-fade=""
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-[3] bg-[#070c16] static-layout:hidden"
          />
        </div>
      </div>
    </section>
  );
}
