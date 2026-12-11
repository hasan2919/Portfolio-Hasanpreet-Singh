"use client";

import { useState } from "react";

import type { Project } from "@/types";

import { ProjectVisual, ScreenshotFrame } from "./ProjectVisual";

/**
 * Cover image when available, designed artwork otherwise.
 * Falls back to the artwork if the image fails to load.
 */
export function ProjectCover({
  project,
  className,
  priority = false,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const image = project.thumbnail?.trim() || project.images[0]?.trim();

  if (image && !failed) {
    return (
      <ScreenshotFrame
        project={project}
        src={image}
        alt={`${project.title} screenshot`}
        priority={priority}
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return <ProjectVisual project={project} className={className} />;
}
