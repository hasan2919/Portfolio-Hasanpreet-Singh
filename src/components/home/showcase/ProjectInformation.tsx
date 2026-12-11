"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { ProjectStatusBadge } from "@/components/projects/ProjectCard";
import type { Project } from "@/types";

/* =========================================
   PROJECT INFORMATION
   Every project's details sit in the same grid
   cell, so the panel keeps the height of the
   tallest one (no layout shift). Only the active
   one is visible and reachable.
========================================= */

export function ProjectInformation({
  projects,
  active,
}: {
  projects: Project[];
  active: number;
}) {
  return (
    <div className="grid">
      {projects.map((project, index) => {
        const isActive = index === active;
        const tags = [...project.category, ...project.technologies.slice(0, 4)];

        return (
          <motion.article
            key={project.id}
            aria-hidden={!isActive}
            inert={!isActive}
            initial={false}
            animate={
              isActive
                ? { opacity: 1, y: 0, filter: "blur(0px)", visibility: "visible" }
                : { opacity: 0, y: index < active ? -14 : 14, filter: "blur(6px)", transitionEnd: { visibility: "hidden" } }
            }
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: isActive ? 0.08 : 0 }}
            className="col-start-1 row-start-1 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10"
          >
            <div>
              <p className="font-mono text-xs tracking-wider text-white/50">
                {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              </p>
              <h3 className="mt-1 font-serif text-[clamp(1.75rem,1.2rem+1.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-white">
                {project.title}
              </h3>
              <ul aria-label="Category and technologies" className="tone-cycle mt-3 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="tone-chip rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4 md:pt-5">
              <p className="line-clamp-3 text-sm leading-relaxed text-white/65 md:text-[15px]">
                {project.description}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <ProjectStatusBadge status={project.status} />
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a0b1a] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  View project <ArrowUpRight aria-hidden="true" className="size-4" />
                  <span className="sr-only">: {project.title}</span>
                </Link>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
