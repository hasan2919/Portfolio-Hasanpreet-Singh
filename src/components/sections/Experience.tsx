import { ArrowRight, Building2, CircleCheck, MapPin } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import {
  professionalHighlights,
} from "@/data/experience";
import { isConfirmedValue } from "@/lib/metadata";
import { cn, formatDateRange } from "@/lib/utils";
import type { Experience as ExperienceItem } from "@/types";

/* =========================================
   EXPERIENCE TIMELINE ENTRY
   Unconfirmed dates, location, employment type
   and status are never displayed.
========================================= */

export function ExperienceTimelineItem({
  experience,
  responsibilityLimit,
  headingLevel = 3,
}: {
  experience: ExperienceItem;
  responsibilityLimit?: number;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  const SubHeading = headingLevel === 2 ? "h3" : "h4";

  const dateRange = formatDateRange(
    isConfirmedValue(experience.startDate) ? experience.startDate : undefined,
    isConfirmedValue(experience.endDate) ? experience.endDate : undefined,
    experience.current &&
      isConfirmedValue(experience.startDate)
  );

  const responsibilities =
    responsibilityLimit === undefined
      ? experience.responsibilities
      : experience.responsibilities.slice(0, responsibilityLimit);

  const hiddenCount =
    experience.responsibilities.length - responsibilities.length;

  return (
    <li className="relative pl-10 sm:pl-14">
      {/* Timeline node */}
      <span
        aria-hidden="true"
        className="absolute top-1 left-0 flex size-7 items-center justify-center rounded-full bg-primary shadow-glow sm:size-9"
      >
        <span className="size-2.5 rounded-full bg-primary-foreground" />
      </span>

      <article className="surface-card overflow-hidden">
        <header className="flex flex-col gap-4 border-b border-border p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-primary-hover sm:flex">
              <Building2 aria-hidden="true" className="size-6" />
            </span>
            <div>
              <Heading className="text-xl">{experience.role}</Heading>
              <p className="mt-1 font-semibold text-primary-hover">
                {experience.company}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                {isConfirmedValue(experience.employmentType) ? (
                  <span>{experience.employmentType}</span>
                ) : null}
                {isConfirmedValue(experience.location) ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    {experience.location}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          {dateRange ? (
            <Badge variant="primary" className="w-fit">
              {dateRange}
            </Badge>
          ) : null}
        </header>

        <div className="p-6 sm:p-8">
          <p className="leading-relaxed text-muted">{experience.description}</p>

          <SubHeading className="mt-7 text-sm font-semibold tracking-wide uppercase">
            Key responsibilities
          </SubHeading>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {responsibilities.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed">
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-success-text"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {hiddenCount > 0 ? (
            <ButtonLink
              href="/experience"
              variant="link"
              className="mt-5"
              rightIcon={<ArrowRight />}
            >
              See all {experience.responsibilities.length} responsibilities
            </ButtonLink>
          ) : null}

          <SubHeading className="mt-7 text-sm font-semibold tracking-wide uppercase">
            Technology stack
          </SubHeading>
          <ul aria-label="Technologies used" className="tone-cycle mt-4 flex flex-wrap gap-2">
            {experience.technologies.map((tech) => (
              <li key={tech}>
                <Badge variant="tone">{tech}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </li>
  );
}

/* =========================================
   HIGHLIGHT CARDS
========================================= */

export function ExperienceHighlights({
  limit,
  className,
}: {
  limit?: number;
  className?: string;
}) {
  const items =
    limit === undefined
      ? professionalHighlights
      : professionalHighlights.slice(0, limit);

  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {items.map((item, index) => (
        <ScrollReveal as="li" key={item.id} index={index}>
          <div className="surface-card flex h-full gap-4 p-5">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <Icon name={item.icon} className="size-5" />
            </span>
            <div>
              <h3 className="text-base">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </div>
          </div>
        </ScrollReveal>
      ))}
    </ul>
  );
}
