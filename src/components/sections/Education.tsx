import { GraduationCap } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  academicInterests,
  academicStatus,
  education,
  educationHighlights,
} from "@/data/education";
import { isConfirmedValue } from "@/lib/metadata";
import { cn, formatDateRange } from "@/lib/utils";

/* =========================================
   EDUCATION
   Unconfirmed dates, grades and university are
   hidden.
========================================= */

export interface EducationProps {
  headingLevel?: 2 | 3;
  className?: string;
  /** Section number (homepage only). */
  index?: number;
}

export function Education({ headingLevel = 2, className, index }: EducationProps) {
  const SubHeading = headingLevel === 2 ? "h3" : "h4";

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className={cn("section-padding", className)}
    >
      <div className="portfolio-container">
        <ScrollReveal>
          <SectionHeading
            index={index}
            id="education-heading"
            headingLevel={headingLevel}
            eyebrow="Education"
            title="Academic Background"
            highlight="Background"
          />
        </ScrollReveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          {education.map((item) => {
            const dates = formatDateRange(
              isConfirmedValue(item.startDate) ? item.startDate : undefined,
              isConfirmedValue(item.endDate) ? item.endDate : undefined
            );

            return (
              <ScrollReveal key={item.id}>
                <article className="relative isolate h-full overflow-hidden rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
                  <GraduationCap
                    aria-hidden="true"
                    className="absolute -right-6 -bottom-8 -z-10 size-48 text-primary opacity-[0.06]"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success" dot>
                      {academicStatus.status} · {academicStatus.currentYear}
                    </Badge>
                    {dates ? <Badge variant="outline">{dates}</Badge> : null}
                  </div>

                  <SubHeading className="mt-5 text-xl font-semibold">
                    {item.degree}
                  </SubHeading>
                  <p className="mt-1 text-lg font-medium gradient-text w-fit">
                    {item.specialization}
                  </p>
                  <p className="mt-3 font-medium">{item.institution}</p>
                  {isConfirmedValue(item.university) ? (
                    <p className="text-sm text-muted">{item.university}</p>
                  ) : null}
                  {isConfirmedValue(item.location) ? (
                    <p className="text-sm text-muted">{item.location}</p>
                  ) : null}
                  {isConfirmedValue(item.grade) ? (
                    <p className="mt-2 text-sm">Grade: {item.grade}</p>
                  ) : null}

                  {item.description ? (
                    <p className="mt-5 leading-relaxed text-muted">
                      {item.description}
                    </p>
                  ) : null}

                  <p className="mt-6 font-mono text-xs font-medium tracking-wide text-muted uppercase">
                    Academic interests
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {academicInterests.map((interest) => (
                      <li key={interest.id}>
                        <Badge
                          variant="default"
                          icon={<Icon name={interest.icon} />}
                        >
                          {interest.title}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </article>
              </ScrollReveal>
            );
          })}

          <ul className="grid gap-4">
            {educationHighlights.map((highlight, index) => (
              <ScrollReveal as="li" key={highlight.id} index={index + 1}>
                <div className="surface-card flex h-full gap-4 p-5">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-hover">
                    <Icon name={highlight.icon} className="size-5" />
                  </span>
                  <div>
                    <SubHeading className="text-base font-semibold">
                      {highlight.title}
                    </SubHeading>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {highlight.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
