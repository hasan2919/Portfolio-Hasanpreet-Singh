"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { Project } from "@/types";

/* =========================================
   PROJECT NAVIGATION
   Previous / next, one progress indicator per
   project (fills with the scroll position) and a
   counter. All controls are real buttons.
========================================= */

function Indicator({
  index,
  project,
  position,
  active,
  onSelect,
}: {
  index: number;
  project: Project;
  position: MotionValue<number>;
  active: boolean;
  onSelect: (index: number) => void;
}) {
  const fill = useTransform(position, (p) => Math.min(1, Math.max(0, p - index + 1)));

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(index)}
        aria-label={`Show project ${index + 1}: ${project.title}`}
        aria-current={active ? "true" : undefined}
        className="group flex h-11 w-9 items-center sm:w-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-white/30">
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-[linear-gradient(90deg,#b69bff,#ff8a33)]"
            style={{ scaleX: fill }}
          />
        </span>
      </button>
    </li>
  );
}

const arrowClass =
  "grid size-11 place-items-center rounded-full border border-white/15 text-white transition-[background-color,opacity] hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function ProjectNavigation({
  projects,
  position,
  active,
  onSelect,
}: {
  projects: Project[];
  position: MotionValue<number>;
  active: number;
  onSelect: (index: number) => void;
}) {
  const last = projects.length - 1;

  return (
    <nav aria-label="Case study navigation" className="flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        className={arrowClass}
        onClick={() => onSelect(active - 1)}
        disabled={active <= 0}
        aria-label="Previous project"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
      </button>

      <ol className="flex items-center gap-1.5">
        {projects.map((project, index) => (
          <Indicator
            key={project.id}
            index={index}
            project={project}
            position={position}
            active={index === active}
            onSelect={onSelect}
          />
        ))}
      </ol>

      <button
        type="button"
        className={arrowClass}
        onClick={() => onSelect(active + 1)}
        disabled={active >= last}
        aria-label="Next project"
      >
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>

      <p className="ml-1 font-mono text-xs tabular-nums text-white/60" aria-live="off">
        <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
      </p>
    </nav>
  );
}
