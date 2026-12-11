"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";

import { skillCategories } from "@/data/skills";

/* =========================================
   ARCHITECTURE STACK 3D
   "How I build": the four layers of a full-stack
   product as isometric slabs. Scrolling explodes
   the stack apart and walks through each layer;
   data packets travel between them.

   Desktop (lg+): sticky, scroll-driven.
   Mobile / tablet: explodes once in view, no pin.
   Reduced motion: already exploded, no packets.

   Every technology shown comes from src/data/skills.
========================================= */

type Mode = "scroll" | "inview" | "static";

const pick = (id: string, count: number) =>
  (skillCategories.find((category) => category.id === id)?.skills ?? [])
    .slice(0, count)
    .map((skill) => skill.name);

const LAYERS = [
  {
    id: "client",
    label: "Client",
    title: "Web & mobile interfaces",
    fill: "#2f6f9a",
    tone: "var(--tone-violet)",
    skills: [...pick("frontend", 4), ...pick("mobile", 2)],
  },
  {
    id: "api",
    label: "API",
    title: "Secure REST services",
    fill: "#3d5a80",
    tone: "var(--tone-pink)",
    skills: pick("backend", 5),
  },
  {
    id: "data",
    label: "Data",
    title: "Databases & sync",
    fill: "#14b8a6",
    tone: "var(--tone-teal)",
    skills: pick("database", 4),
  },
  {
    id: "cloud",
    label: "Cloud",
    title: "Deployment & CI/CD",
    fill: "#b08a4a",
    tone: "var(--tone-orange)",
    skills: pick("cloud-devops", 5),
  },
];

const COUNT = LAYERS.length;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** One slab. Layer 0 (client) sits on top. */
function Slab({
  layer,
  index,
  gap,
  active,
}: {
  layer: (typeof LAYERS)[number];
  index: number;
  gap: MotionValue<number>;
  active: boolean;
}) {
  const level = COUNT - 1 - index;
  const z = useTransform(gap, (g) => g * level + (active ? 18 : 0));
  const smoothZ = useSpring(z, { stiffness: 140, damping: 22 });

  return (
    <motion.div
      className="arch-slab absolute inset-0 [transform-style:preserve-3d]"
      style={{ z: smoothZ, "--fill": layer.fill } as MotionStyle}
      data-active={active ? "" : undefined}
    >
      {/* Underside, for thickness */}
      <div aria-hidden="true" className="arch-slab-base absolute inset-0 rounded-[22px]" />
      {/* Top face */}
      <div className="arch-slab-top absolute inset-0 flex flex-col justify-between rounded-[22px] p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.2em] text-white/70 uppercase">
            {String(index + 1).padStart(2, "0")} · {layer.label}
          </span>
          <span className="arch-led size-2 rounded-full" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {layer.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/90"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function ArchitectureStack3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>("inview");
  const [active, setActive] = useState(-1);

  // Distance between slabs (px). 14 = collapsed, 92 = exploded.
  const gap = useMotionValue(14);
  const gapCss = useMotionTemplate`${gap}px`;

  // Pointer parallax on the whole scene.
  const tiltX = useSpring(0, { stiffness: 60, damping: 16 });
  const tiltY = useSpring(0, { stiffness: 60, damping: 16 });
  const rotateX = useTransform(tiltY, (v) => 56 - v * 8);
  const rotateZ = useTransform(tiltX, (v) => -40 + v * 10);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const next: Mode = reduce.matches ? "static" : desktop.matches ? "scroll" : "inview";
      setMode(next);
      if (next === "static") {
        gap.set(92);
        setActive(-1);
      }
    };
    update();
    desktop.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, [gap]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (mode !== "scroll") return;
    // 0 → 0.3: explode. 0.3 → 1: walk the layers top to bottom.
    gap.set(14 + clamp(progress / 0.3, 0, 1) * 78);
    const step = progress < 0.3 ? -1 : clamp(Math.floor(((progress - 0.3) / 0.7) * COUNT), 0, COUNT - 1);
    setActive((current) => (current === step ? current : step));
  });

  const animated = mode !== "static";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="architecture-heading"
      className="relative lg:h-[260svh] static-layout:lg:h-auto"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center static-layout:lg:static static-layout:lg:h-auto">
        <div className="portfolio-container grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6 lg:py-0">
          {/* Copy + layer list */}
          <div className="relative z-[1]">
            <p className="eyebrow">How I build</p>
            <h2
              id="architecture-heading"
              className="mt-3 font-display text-[clamp(1.6rem,1.1rem+1.8vw,2.75rem)] leading-[1] font-bold tracking-[-0.03em] uppercase"
            >
              Full stack, <span className="gradient-text">every layer</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              The layers I work across, from the interface people use to the servers it runs on.
            </p>

            <ol className="mt-8 grid gap-2">
              {LAYERS.map((layer, index) => {
                const lit = active === -1 || active === index;
                return (
                  <li
                    key={layer.id}
                    className="grid grid-cols-[2.25rem_1fr] items-baseline gap-2 border-t border-border py-3 transition-opacity duration-500"
                    style={{ opacity: lit ? 1 : 0.4, "--tone": layer.tone } as CSSProperties}
                  >
                    <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="text-base font-semibold">
                        <span className="tone-text">{layer.label}</span>
                        <span className="text-muted"> · {layer.title}</span>
                      </h3>
                      <p className="mt-1 text-sm text-muted">{layer.skills.join(" · ")}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 3D stack (decorative: the list above carries the content) */}
          <motion.div
            aria-hidden="true"
            className="arch-scene relative mx-auto flex h-[clamp(380px,62vw,560px)] w-full items-center justify-center"
            onPointerMove={(event) => {
              if (!animated || event.pointerType !== "mouse") return;
              const rect = event.currentTarget.getBoundingClientRect();
              tiltX.set((event.clientX - rect.left) / rect.width - 0.5);
              tiltY.set((event.clientY - rect.top) / rect.height - 0.5);
            }}
            onPointerLeave={() => {
              tiltX.set(0);
              tiltY.set(0);
            }}
            onViewportEnter={() => {
              if (mode === "inview") gap.set(92);
            }}
            viewport={{ once: true, amount: 0.4 }}
          >
            <div className="arch-glow pointer-events-none absolute inset-0" />
            <motion.div
              className="relative h-[clamp(160px,30vw,220px)] w-[clamp(240px,46vw,340px)] [transform-style:preserve-3d]"
              style={{ rotateX, rotateZ, "--gap": gapCss } as MotionStyle}
            >
              {/* Connectors and packets run through the stack */}
              {animated
                ? [0.22, 0.5, 0.78].map((x, i) => (
                    <div
                      key={x}
                      className="absolute [transform-style:preserve-3d]"
                      style={{ left: `${x * 100}%`, top: `${(0.3 + i * 0.2) * 100}%` }}
                    >
                      <span className="arch-wire absolute" />
                      <span className="arch-packet absolute" style={{ animationDelay: `${i * -0.9}s` }} />
                    </div>
                  ))
                : null}

              {LAYERS.map((layer, index) => (
                <Slab key={layer.id} layer={layer} index={index} gap={gap} active={active === index} />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
