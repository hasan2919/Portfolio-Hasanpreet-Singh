"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight } from "lucide-react";

import { ProjectAmbientLighting } from "@/components/home/showcase/ProjectAmbientLighting";
import { ProjectDeviceMockup, type DeviceKind } from "@/components/home/showcase/ProjectDeviceMockup";
import { ProjectInformation } from "@/components/home/showcase/ProjectInformation";
import { ProjectNavigation } from "@/components/home/showcase/ProjectNavigation";
import type { Project } from "@/types";

/* =========================================
   PROJECT SHOWCASE 3D
   Homepage "Selected case studies".

   Desktop (lg+): a sticky stage. Scroll progress
   drives one "position" value; each device derives
   its x / y / z, rotation, scale and opacity from
   its distance to that position, so scrolling up
   reverses everything. Arrow and indicator clicks
   scroll the page to the project's hold point, so
   scroll and manual navigation never disagree.

   Mobile / tablet: no long sticky section. One
   project at a time, swipe or buttons.

   Reduced motion: no sticky, no springs; buttons
   switch projects instantly.
========================================= */

type Mode = "scroll" | "swipe" | "static";

// Real screenshots, each in a different device.
const DEVICE_BY_PROJECT: Record<string, DeviceKind> = {
  "pte-platform": "browser",
  "ielts-platform": "monitor",
  "fuelex-crm": "laptop",
  "fashion-ecommerce": "browser-light",
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Scroll progress → project position, with a hold on every project. */
function progressToPosition(progress: number, count: number) {
  const raw = clamp(progress * count - 0.5, 0, count - 1);
  const base = Math.floor(raw);
  if (base >= count - 1) return count - 1;
  return base + easeInOut(clamp((raw - base - 0.18) / 0.64, 0, 1));
}

/** The scroll progress at the centre of a project's hold. */
const positionToProgress = (index: number, count: number) => (index + 0.5) / count;

type Pose = { x: number; y: number; z: number; rotateY: number; rotateX: number; scale: number; opacity: number; dim: number };

function pose(distance: number, mode: Mode, width: number): Pose {
  const d = clamp(distance, -2.2, 2.2);
  const a = Math.abs(d);

  if (mode === "scroll") {
    return {
      x: d * width * 0.33,
      y: a * 26,
      z: -a * 420,
      rotateY: -d * 34,
      rotateX: 4 - Math.min(a, 1) * 2,
      scale: 1 - Math.min(a, 2) * 0.12,
      opacity: a > 1.85 ? Math.max(0, 1 - (a - 1.85) * 3) : 1,
      dim: Math.min(a, 1) * 0.5,
    };
  }

  // Lighter transitions: one project at a time.
  return {
    x: d * width * 0.72,
    y: 0,
    z: -a * 160,
    rotateY: -d * 22,
    rotateX: 0,
    scale: 1 - Math.min(a, 1) * 0.12,
    opacity: Math.max(0, 1 - a * 1.1),
    dim: Math.min(a, 1) * 0.4,
  };
}

function ShowcaseSlide({
  project,
  index,
  position,
  mode,
  width,
  active,
  onSelect,
}: {
  project: Project;
  index: number;
  position: MotionValue<number>;
  mode: MotionValue<Mode>;
  width: MotionValue<number>;
  active: boolean;
  onSelect: (index: number) => void;
}) {
  const inputs = [position, mode, width] as MotionValue[];
  const get = (values: unknown[]) =>
    pose(index - (values[0] as number), values[1] as Mode, values[2] as number);
  const x = useTransform(inputs, (v: unknown[]) => get(v).x);
  const y = useTransform(inputs, (v: unknown[]) => get(v).y);
  const z = useTransform(inputs, (v: unknown[]) => get(v).z);
  const rotateY = useTransform(inputs, (v: unknown[]) => get(v).rotateY);
  const rotateX = useTransform(inputs, (v: unknown[]) => get(v).rotateX);
  const scale = useTransform(inputs, (v: unknown[]) => get(v).scale);
  const opacity = useTransform(inputs, (v: unknown[]) => get(v).opacity);
  const dim = useTransform(inputs, (v: unknown[]) => get(v).dim);
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));

  const device = (
    <ProjectDeviceMockup
      project={project}
      kind={DEVICE_BY_PROJECT[project.id] ?? "browser"}
    />
  );

  return (
    <motion.div
      className="col-start-1 row-start-1 will-change-transform [transform-style:preserve-3d]"
      style={{ x, y, z, rotateY, rotateX, scale, opacity, visibility }}
    >
      <div
        data-active={active ? "" : undefined}
        className="showcase-device relative"
      >
        {active ? (
          <Link href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden="true" className="block">
            {device}
          </Link>
        ) : (
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onSelect(index)} className="block cursor-pointer">
            {device}
          </button>
        )}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[calc(var(--u)*1)] bg-[#05061a]"
          style={{ opacity: dim }}
        />
      </div>
    </motion.div>
  );
}

export function ProjectShowcase3D({
  projects,
  viewAll = { href: "/projects", label: "View all projects" },
}: {
  projects: Project[];
  /** Header link; null hides it (the projects page). */
  viewAll?: { href: string; label: string } | null;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const count = projects.length;

  const [mode, setMode] = useState<Mode>("swipe");
  const [active, setActive] = useState(0);
  const modeRef = useRef<Mode>(mode);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const modeValue = useMotionValue<Mode>("swipe");
  const widthValue = useMotionValue(1280);

  const position = useMotionValue(0);
  const smooth = useSpring(position, { stiffness: 120, damping: 26, mass: 0.7 });
  const display = mode === "static" ? position : smooth;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const { scrollYProgress: enter } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });

  // Entrance depth + pointer parallax on the whole scene.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const parallaxY = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const sceneRotateY = useTransform(parallaxX, (v) => v * 6);
  const sceneRotateX = useTransform([enter, parallaxY, modeValue] as MotionValue[], ([e, py, m]: unknown[]) =>
    m === "scroll" ? (1 - (e as number)) * 16 - (py as number) * 4 : 0
  );
  const sceneZ = useTransform([enter, modeValue] as MotionValue[], ([e, m]: unknown[]) =>
    m === "scroll" ? (1 - (e as number)) * -500 : 0
  );
  const sceneOpacity = useTransform([enter, modeValue] as MotionValue[], ([e, m]: unknown[]) =>
    m === "scroll" ? clamp((e as number) * 1.6 - 0.2, 0, 1) : 1
  );

  // Pick the driver from the viewport and motion preference.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const next: Mode = reduce.matches ? "static" : desktop.matches ? "scroll" : "swipe";
      modeRef.current = next;
      modeValue.set(next);
      widthValue.set(stageRef.current?.clientWidth ?? window.innerWidth);
      setMode(next);
      if (next === "scroll") position.jump(progressToPosition(scrollYProgress.get(), count));
    };
    update();
    desktop.addEventListener("change", update);
    reduce.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [count, modeValue, position, scrollYProgress, widthValue]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (modeRef.current === "scroll") position.set(progressToPosition(progress, count));
  });

  useMotionValueEvent(position, "change", (value) => {
    const next = clamp(Math.round(value), 0, count - 1);
    setActive((current) => (current === next ? current : next));
  });

  const select = useCallback(
    (index: number) => {
      const target = clamp(index, 0, count - 1);
      const section = sectionRef.current;
      if (modeRef.current === "scroll" && section) {
        const top = section.getBoundingClientRect().top + window.scrollY;
        const travel = section.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + positionToProgress(target, count) * travel, behavior: "smooth" });
      } else {
        position.set(target);
      }
    },
    [count, position]
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      select(active - 1);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="projects-heading"
      aria-roledescription="carousel"
      onKeyDown={onKeyDown}
      className="project-showcase relative bg-[#05061a] text-white lg:h-[440svh] static-layout:lg:h-auto"
    >
      <div className="relative flex flex-col overflow-hidden lg:sticky lg:top-0 lg:h-svh static-layout:lg:static static-layout:lg:h-auto">
        <ProjectAmbientLighting count={count} position={display} />

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="portfolio-container relative z-[2] flex flex-col gap-4 pt-16 sm:flex-row sm:items-end sm:justify-between lg:pt-[calc(var(--navbar-height)+16px)]"
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-[#ffa15c] uppercase"><span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a33]" />Selected work</p>
            <h2
              id="projects-heading"
              className="mt-2 font-display text-[clamp(1.5rem,1.1rem+1.5vw,2.5rem)] font-bold tracking-[-0.03em] text-white uppercase"
            >
              Selected case studies
            </h2>
          </div>
          {viewAll ? (
          <Link
            href={viewAll.href}
            className="inline-flex w-fit shrink-0 items-center gap-1.5 border-b border-white/40 pb-1 text-xs font-semibold tracking-[0.14em] uppercase transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {viewAll.label} <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
          ) : null}
        </motion.div>

        {/* 3D stage */}
        <motion.div
          ref={stageRef}
          onPointerMove={(event) => {
            if (modeRef.current !== "scroll" || event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
            pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
          }}
          onPointerLeave={() => {
            pointerX.set(0);
            pointerY.set(0);
          }}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const touch = event.changedTouches[0];
            touchStart.current = null;
            if (!start || !touch || modeRef.current === "scroll") return;
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) select(active + (dx < 0 ? 1 : -1));
          }}
          className="showcase-stage relative z-[1] grid h-[calc(var(--u)*42)] place-items-center [touch-action:pan-y] lg:h-auto lg:min-h-0 lg:flex-1 static-layout:lg:h-[calc(var(--u)*42)] static-layout:lg:flex-none"
        >
          <motion.div
            className="grid place-items-center [transform-style:preserve-3d]"
            style={{ rotateY: sceneRotateY, rotateX: sceneRotateX, z: sceneZ, opacity: sceneOpacity }}
          >
            {projects.map((project, index) => (
              <ShowcaseSlide
                key={project.id}
                project={project}
                index={index}
                position={display}
                mode={modeValue}
                width={widthValue}
                active={index === active}
                onSelect={select}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* Information + navigation */}
        <div className="portfolio-container relative z-[2] grid gap-6 pt-4 pb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12 lg:pb-8">
          <ProjectInformation projects={projects} active={active} />
          <ProjectNavigation projects={projects} position={display} active={active} onSelect={select} />
        </div>
      </div>
    </section>
  );
}
