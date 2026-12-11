"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

/* =========================================
   PROJECT AMBIENT LIGHTING
   Midnight backdrop with one light layer per
   project. Only layer opacity changes while
   scrolling (GPU-friendly), so the light colour
   cross-fades with the active project.
========================================= */

export const AMBIENT_TONES: [string, string][] = [
  ["122 39 248", "224 57 154"], // violet / pink
  ["20 184 166", "14 165 233"], // teal / sky
  ["255 122 26", "155 77 255"], // fuel orange / purple
  ["224 57 154", "132 204 22"], // pink / lime
];

function LightLayer({
  index,
  position,
}: {
  index: number;
  position: MotionValue<number>;
}) {
  const opacity = useTransform(position, (p) => Math.max(0, 1 - Math.abs(p - index)));
  const [a, b] = AMBIENT_TONES[index % AMBIENT_TONES.length];

  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0 will-change-[opacity]"
      style={{
        opacity,
        background: `radial-gradient(42% 46% at 50% 46%, rgb(${a} / 0.34), transparent 70%), radial-gradient(30% 34% at 84% 18%, rgb(${b} / 0.22), transparent 72%), radial-gradient(28% 30% at 12% 82%, rgb(${b} / 0.16), transparent 72%)`,
      }}
    />
  );
}

export function ProjectAmbientLighting({
  count,
  position,
}: {
  count: number;
  position: MotionValue<number>;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, index) => (
        <LightLayer key={index} index={index} position={position} />
      ))}

      {/* Orbital lines */}
      <svg
        className="showcase-orbits absolute top-1/2 left-1/2 h-[120%] w-[150%] -translate-x-1/2 -translate-y-1/2"
        viewBox="0 0 1600 900"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="orbit-a" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#7a27f8" stopOpacity="0" />
            <stop offset="0.45" stopColor="#b69bff" stopOpacity="0.55" />
            <stop offset="0.75" stopColor="#ff8a33" stopOpacity="0.5" />
            <stop offset="1" stopColor="#3b5bff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="orbit-b" x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="#3b5bff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#8fa6ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7a27f8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="showcase-orbit-spin">
          <ellipse cx="800" cy="450" rx="700" ry="210" stroke="url(#orbit-a)" strokeWidth="1.4" transform="rotate(-8 800 450)" />
          <ellipse cx="800" cy="450" rx="560" ry="150" stroke="url(#orbit-b)" strokeWidth="1" transform="rotate(6 800 450)" />
          <ellipse cx="800" cy="450" rx="760" ry="300" stroke="url(#orbit-b)" strokeWidth="0.8" strokeDasharray="2 10" transform="rotate(-3 800 450)" />
        </g>
      </svg>

      {/* Floor glow and horizon */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(50%_60%_at_50%_100%,rgb(122_39_248/0.22),transparent_75%)]" />
      <div className="absolute inset-x-[8%] top-[68%] h-px bg-[linear-gradient(90deg,transparent,rgb(182_155_255/0.25),transparent)]" />
      {/* Fine star dust */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1.2px)] [background-size:44px_44px] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)] opacity-40" />
    </div>
  );
}
