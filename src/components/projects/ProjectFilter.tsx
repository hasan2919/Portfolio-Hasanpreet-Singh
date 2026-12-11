"use client";

import { useId, useMemo, useState } from "react";

import { AnimatePresence, motion } from "motion/react";
import { FolderSearch } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { featureConfig } from "@/config/site";
import {
  getAvailableProjectCategories,
  type ProjectFilterCategory,
} from "@/data/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

import { ProjectCard } from "./ProjectCard";

/* =========================================
   PROJECT FILTER
   Toggle buttons (aria-pressed) filter the grid.
   Only categories that contain projects are shown.
   The result count is announced politely.
========================================= */

export interface ProjectFilterProps {
  projects: Project[];
}

export function ProjectFilter({ projects }: ProjectFilterProps) {
  const [active, setActive] = useState<ProjectFilterCategory>("All");
  const labelId = useId();

  const categories = useMemo(() => getAvailableProjectCategories(), []);

  const counts = useMemo(() => {
    const result = new Map<ProjectFilterCategory, number>();

    for (const category of categories) {
      result.set(
        category,
        category === "All"
          ? projects.length
          : projects.filter((project) =>
              project.category.includes(category)
            ).length
      );
    }

    return result;
  }, [categories, projects]);

  const visibleProjects =
    active === "All"
      ? projects
      : projects.filter((project) => project.category.includes(active));

  const showFilters =
    featureConfig.enableProjectFilters && categories.length > 2;

  return (
    <div>
      {showFilters ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-labelledby={labelId}
            className="flex flex-wrap gap-2"
          >
            <span id={labelId} className="sr-only">
              Filter projects by category
            </span>
            {categories.map((category) => {
              const isActive = category === active;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(category)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive
                      ? "border-transparent bg-foreground text-background"
                      : "border-border bg-surface text-muted hover:border-input-border hover:text-foreground"
                  )}
                >
                  {category}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      isActive ? "bg-background/20" : "bg-surface-elevated"
                    )}
                  >
                    {counts.get(category) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="text-sm text-muted"
          >
            Showing {visibleProjects.length} of {projects.length} projects
          </p>
        </div>
      ) : null}

      {visibleProjects.length > 0 ? (
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleProjects.map((project) => (
              <motion.li
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
              >
                <ProjectCard project={project} headingLevel={2} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-card border border-dashed border-border px-6 py-16 text-center">
          <FolderSearch aria-hidden="true" className="size-10 text-muted" />
          <p className="font-medium">No projects in this category yet.</p>
          <Button variant="outline" onClick={() => setActive("All")}>
            Show all projects
          </Button>
        </div>
      )}
    </div>
  );
}
