import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Tilt3D } from "@/components/animations/Tilt3D";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { Project, ProjectStatus } from "@/types";

import { ProjectCover } from "./ProjectCover";

/* =========================================
   PROJECT STATUS
========================================= */

const statusVariants: Record<ProjectStatus, BadgeVariant> = {
  Completed: "success",
  Live: "primary",
  Maintained: "secondary",
  "In Development": "warning",
};

export function ProjectStatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  return (
    <Badge variant={statusVariants[status]} dot className={className}>
      <span className="sr-only">Status: </span>
      {status}
    </Badge>
  );
}


/* =========================================
   PROJECT CARD
========================================= */

export interface ProjectCardProps {
  project: Project;
  headingLevel?: 2 | 3;
  className?: string;
}

export function ProjectCard({
  project,
  headingLevel = 3,
  className,
}: ProjectCardProps) {
  const Heading = `h${headingLevel}` as const;
  const href = `/projects/${project.slug}`;
  const technologies = project.technologies.slice(0, 6);
  const remaining = project.technologies.length - technologies.length;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col",
        className
      )}
    >
      {/* Raised above the title link's full-card overlay so the
          tilt receives pointer events; the image links too, but is
          hidden from keyboard and screen readers (the title link is
          the accessible target). */}
      <Tilt3D max={7} className="relative z-10">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block overflow-hidden rounded-card border border-foreground/10 shadow-card transition-[border-color,box-shadow] duration-300 group-hover:border-foreground/25 group-hover:shadow-elevated"
      >
        <ProjectCover
          project={project}
          className="aspect-[16/10] w-full transition-transform duration-700 ease-out-soft motion-safe:group-hover:scale-[1.03]"
        />
        <ProjectStatusBadge
          status={project.status}
          className="absolute top-4 right-4 border-white/20 bg-black/55 text-white backdrop-blur-sm"
        />
      </Link>
      </Tilt3D>

      <div className="flex flex-1 flex-col pt-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
          {project.category.join(" · ")}
        </p>

        <Heading className="mt-3 text-[clamp(1.4rem,1.15rem+0.9vw,1.9rem)] leading-[1.1] font-semibold tracking-[-0.04em]">
          <Link
            href={href}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
          {project.description}
        </p>

        {technologies.length > 0 ? (
          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-foreground/15 px-3 py-1 text-[0.68rem] font-semibold tracking-[0.12em] uppercase"
              >
                {tech}
              </li>
            ))}
            {remaining > 0 ? (
              <li className="rounded-full px-2 py-1 text-[0.68rem] font-semibold tracking-[0.12em] text-muted uppercase">
                +{remaining} more
              </li>
            ) : null}
          </ul>
        ) : null}

        {/* Spec row with vertical dividers */}
        <dl className="mt-6 flex divide-x divide-border border-y border-border py-3">
          <div className="pr-5">
            <dt className="sr-only">Key features</dt>
            <dd className="text-lg font-medium tracking-tight">{project.features.length}</dd>
            <dd aria-hidden="true" className="text-xs text-muted">Key features</dd>
          </div>
          {project.technologies.length > 0 ? (
            <div className="px-5">
              <dt className="sr-only">Technologies</dt>
              <dd className="text-lg font-medium tracking-tight">{project.technologies.length}</dd>
              <dd aria-hidden="true" className="text-xs text-muted">Technologies</dd>
            </div>
          ) : null}
          <div className="min-w-0 px-5">
            <dt className="sr-only">Status</dt>
            <dd className="truncate text-lg font-medium tracking-tight">{project.status}</dd>
            <dd aria-hidden="true" className="text-xs text-muted">Status</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-sm text-muted">{project.role}</span>
          <span
            aria-hidden="true"
            className="metal-fill inline-flex size-11 shrink-0 items-center justify-center rounded-full"
          >
            <ArrowUpRight className="size-4.5 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>

      {/* Focus ring for the stretched link */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-card ring-ring group-has-[a:focus-visible]:ring-2"
      />
    </article>
  );
}
