"use client";

import { useEffect, useRef } from "react";

import { LocalTime } from "@/components/bento/BentoClient";
import { personalInfo } from "@/data/personal";
import { primarySkills } from "@/data/skills";

/* =========================================
   PIXEL STATEMENT
   Continues from the black CRT at the end of the
   stage:

   1. Facts in pixel type along the top; the
      statement types out line by line (last line
      in teal with an RGB split).
   2. A blocky pixel dissolve rises from the bottom
      and reveals the light page, where the same
      statement is set in the serif face.

   Screen readers get the statement once as text.
   Reduced motion: the light serif version, static.
   No JavaScript: the full pixel statement on black.
========================================= */

const LINES = [
  "Clean code ships features.",
  "Thoughtful engineering earns trust.",
  "I care about both.",
];
const ACCENT_LINE = 2;
const CELL = 26;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function noise(x: number, y: number) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function PixelStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelRef = useRef<HTMLDivElement>(null);
  const serifRef = useRef<HTMLDivElement>(null);
  const factsRef = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const pixel = pixelRef.current;
    const serif = serifRef.current;
    if (!section || !canvas || !pixel || !serif) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lines = Array.from(pixel.querySelectorAll<HTMLElement>("[data-line]"));
    const total = LINES.reduce((sum, line) => sum + line.length, 0);
    let frame = 0;
    let drawnKey = "";

    const draw = (dissolve: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const key = `${Math.round(dissolve * 200)}-${width}-${height}`;
      if (key === drawnKey) return;
      drawnKey = key;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const g = canvas.getContext("2d");
      if (!g) return;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, width, height);
      if (dissolve <= 0) return;

      const surface = getComputedStyle(section).getPropertyValue("--surface").trim() || "#ffffff";
      const columns = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      // The front rises from the bottom with a ragged, pixelated edge.
      // 1.5 lets the ragged edge (+0.3 noise) clear the top row fully
      // opaque at dissolve = 1, so no grey or dark cells stay behind.
      const front = dissolve * 1.5;

      for (let row = 0; row < rows; row++) {
        const fromBottom = (rows - row) / rows;
        for (let column = 0; column < columns; column++) {
          const edge = fromBottom + noise(column, row) * 0.3;
          const fill = front - edge;
          if (fill <= 0) continue;
          g.globalAlpha = clamp01(fill * 6);
          g.fillStyle = fill < 0.08 ? "#8fa1b5" : surface;
          g.fillRect(column * CELL, row * CELL, CELL + 0.5, CELL + 0.5);
        }
      }
      g.globalAlpha = 1;
    };

    const update = () => {
      frame = 0;

      if (reduceMotion.matches) {
        lines.forEach((line) => line.style.removeProperty("--typed"));
        pixel.style.removeProperty("opacity");
        serif.style.removeProperty("opacity");
        draw(0);
        return;
      }

      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel <= 0 ? 1 : clamp01(-rect.top / travel);

      // 1. Type the lines.
      let budget = Math.round(clamp01(progress / 0.42) * total);
      lines.forEach((line, index) => {
        const length = LINES[index].length;
        const typed = Math.min(length, budget);
        budget -= typed;
        line.style.setProperty("--typed", String(typed));
      });

      // 2. Dissolve to the page surface.
      const dissolve = clamp01((progress - 0.5) / 0.36);
      draw(dissolve);
      pixel.style.opacity = String(1 - clamp01((dissolve - 0.35) / 0.3));
      serif.style.opacity = String(clamp01((dissolve - 0.55) / 0.3));
      if (factsRef.current) {
        factsRef.current.style.opacity = String(1 - clamp01((dissolve - 0.6) / 0.25));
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
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="approach-heading"
      className="relative h-[300svh] static-layout:h-auto"
    >
      <h2 id="approach-heading" className="sr-only">
        Engineering approach
      </h2>
      <p className="sr-only">{LINES.join(" ")}</p>

      <div className="sticky top-0 h-svh overflow-hidden bg-[#070c16] text-[#eef1ec] static-layout:static static-layout:h-auto static-layout:bg-surface static-layout:py-28 static-layout:text-foreground">
        {/* Facts along the top, in pixel type. */}
        <dl
          ref={factsRef}
          className="portfolio-container absolute inset-x-0 top-[calc(var(--navbar-height)+1rem)] z-[1] grid gap-4 font-pixel text-[clamp(1rem,0.85rem+0.45vw,1.35rem)] leading-tight uppercase sm:grid-cols-3 [&_time]:font-pixel [&_time]:text-[1em] static-layout:relative static-layout:top-0 static-layout:font-sans static-layout:text-xs static-layout:font-semibold"
        >
          <div>
            <dt>{personalInfo.yearsOfExperience} in production</dt>
            <dd className="opacity-70">Web, Android &amp; iOS releases</dd>
          </div>
          <div className="sm:text-center">
            <dt>Based in Ludhiana, India</dt>
            <dd className="opacity-70">
              IST (UTC+5:30) · <LocalTime />
            </dd>
          </div>
          <div className="sm:text-right">
            <dt>Fluent in {primarySkills.length} core technologies</dt>
            <dd className="opacity-70">Including React, Node.js &amp; React Native</dd>
          </div>
        </dl>

        {/* Pixel statement, typed while scrolling. */}
        <div
          ref={pixelRef}
          aria-hidden="true"
          className="absolute inset-0 z-[1] flex flex-col items-center justify-center px-6 text-center font-pixel text-[clamp(1.6rem,0.9rem+3vw,4.25rem)] leading-[1.05] static-layout:hidden"
        >
          {LINES.map((line, index) => (
            <span
              key={line}
              data-line=""
              className={
                "block max-w-[calc(var(--typed,999)*1ch)] overflow-hidden whitespace-nowrap " +
                (index === ACCENT_LINE
                  ? "text-[#5fd3c1] [text-shadow:-2px_0_rgb(255_90_90/0.5),2px_0_rgb(90_180_255/0.5)]"
                  : "[text-shadow:-1px_0_rgb(255_60_120/0.35),1px_0_rgb(60_220_255/0.35)]")
              }
            >
              {line}
            </span>
          ))}
        </div>

        {/* Pixel dissolve to the page surface. */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] size-full static-layout:hidden"
        />

        {/* The same statement in serif on the page surface. */}
        <div
          ref={serifRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="absolute inset-0 z-[3] flex flex-col items-center justify-center px-6 text-center static-layout:relative static-layout:inset-auto static-layout:mt-16 static-layout:opacity-100!"
        >
          <p className="statement max-w-5xl text-[clamp(2.4rem,1.3rem+3.9vw,5.5rem)] text-foreground">
            {LINES.map((line, index) => (
              <span key={line} className={index === ACCENT_LINE ? "block text-secondary" : "block"}>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
