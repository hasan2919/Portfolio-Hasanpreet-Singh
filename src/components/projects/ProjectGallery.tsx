"use client";

import { useState } from "react";

import Image from "next/image";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Project } from "@/types";

import { ProjectVisual, ScreenshotFrame } from "./ProjectVisual";

/* =========================================
   PROJECT GALLERY
   Shows screenshots when they exist. Images that
   fail to load are removed instead of showing a
   broken image. With no images, the designed
   project visual is shown with an honest note.
========================================= */

export interface ProjectGalleryProps {
  project: Project;
}

export function ProjectGallery({ project }: ProjectGalleryProps) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState(0);

  const images = project.images
    .map((image) => image.trim())
    .filter((image) => image && !failed.has(image));

  if (images.length === 0) {
    return (
      <figure>
        <ProjectVisual
          project={project}
          className="aspect-[16/9] w-full rounded-card border border-border"
        />
        <figcaption className="mt-3 flex items-center gap-2 text-sm text-muted">
          <ImageOff aria-hidden="true" className="size-4 shrink-0" />
          Screenshots are not published yet. The artwork above is an
          illustrative cover, not a product screenshot.
        </figcaption>
      </figure>
    );
  }

  const current = images[Math.min(selected, images.length - 1)];

  const markFailed = (image: string) =>
    setFailed((previous) => new Set(previous).add(image));

  return (
    <div className="flex flex-col gap-3">
      <ScreenshotFrame
        key={current}
        project={project}
        src={current}
        alt={`${project.title} screenshot ${images.indexOf(current) + 1} of ${images.length}`}
        priority
        fit={0.92}
        onError={() => markFailed(current)}
        className="aspect-[16/9] w-full rounded-card border border-border"
      />

      {images.length > 1 ? (
        <ul
          aria-label="Choose screenshot"
          className="flex gap-3 overflow-x-auto pb-1"
        >
          {images.map((image, index) => (
            <li key={image} className="shrink-0">
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={image === current}
                className={cn(
                  "relative block h-16 w-28 overflow-hidden rounded-lg border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  image === current ? "border-primary" : "border-border opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="112px"
                  className="object-cover"
                  onError={() => markFailed(image)}
                />
                <span className="sr-only">Show screenshot {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
