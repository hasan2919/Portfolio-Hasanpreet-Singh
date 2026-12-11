import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Tilt3D } from "@/components/animations/Tilt3D";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { primarySkills, skillCategories } from "@/data/skills";
import { cn } from "@/lib/utils";

/* =========================================
   SKILLS
   Bento grid of skill categories. No proficiency
   percentages are shown.
========================================= */

// Column spans on the 4-column desktop grid.
const categorySpans: Record<string, string> = {
  frontend: "md:col-span-2",
  backend: "md:col-span-2",
  languages: "md:col-span-1",
  tools: "md:col-span-1",
  mobile: "md:col-span-2",
  database: "md:col-span-2",
  "cloud-devops": "md:col-span-2",
  engineering: "md:col-span-2 lg:col-span-4",
};

// Accent per category keeps the grid colorful
// without relying on color to convey meaning.
const categoryAccents: Record<string, string> = {
  frontend: "from-foreground/[0.06] text-foreground",
  backend: "from-foreground/[0.06] text-foreground",
  languages: "from-foreground/[0.06] text-foreground",
  tools: "from-foreground/[0.06] text-foreground",
  mobile: "from-foreground/[0.06] text-foreground",
  database: "from-foreground/[0.06] text-foreground",
  "cloud-devops": "from-foreground/[0.06] text-foreground",
  engineering: "from-foreground/[0.06] text-foreground",
};

export interface SkillsProps {
  /** Heading level for the section title. */
  headingLevel?: 2 | 3;
  showHeading?: boolean;
}

export function Skills({ headingLevel = 2, showHeading = true }: SkillsProps) {
  const CategoryHeading = headingLevel === 2 ? "h3" : "h4";

  return (
    <section
      id="skills"
      aria-labelledby={showHeading ? "skills-heading" : undefined}
      aria-label={showHeading ? undefined : "Technical skills"}
      className={cn(showHeading && "section-padding")}
    >
      <div className={cn(showHeading && "portfolio-container")}>
        {showHeading ? (
          <ScrollReveal>
            <SectionHeading
              index={2}
              id="skills-heading"
              headingLevel={headingLevel}
              eyebrow="Technical skills"
              title="Technologies I Build With"
              highlight="Build With"
              description="A full-stack toolkit used across production web platforms, cross-platform mobile apps, REST APIs and cloud deployments."
            />
          </ScrollReveal>
        ) : null}

        {/* Primary expertise */}
        <ScrollReveal className={cn(showHeading && "mt-10")}>
          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
            <p className="shrink-0 font-mono text-xs font-medium tracking-wide text-muted uppercase sm:w-40">
              Primary expertise
            </p>
            <ul aria-label="Primary technologies" className="flex flex-wrap gap-2">
              {primarySkills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-gradient-primary p-px"
                >
                  <span className="block rounded-full bg-surface px-3 py-1 text-sm font-medium">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        <div className="mt-5 grid grid-flow-row-dense gap-5 md:grid-cols-2 lg:grid-cols-4">
          {skillCategories.map((category, index) => (
            <ScrollReveal
              key={category.id}
              index={index}
              className={categorySpans[category.id] ?? "md:col-span-2"}
            >
              <Tilt3D max={5} className="h-full">
              <article className="group relative h-full overflow-hidden rounded-card border border-border bg-surface p-6 shadow-card transition-[border-color,box-shadow] duration-200 hover:border-input-border hover:shadow-elevated">
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 top-0 h-24 bg-gradient-to-b to-transparent opacity-80",
                    categoryAccents[category.id]
                  )}
                />
                <div className="relative flex items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface shadow-card",
                      categoryAccents[category.id]
                    )}
                  >
                    <Icon name={category.icon} className="size-5" />
                  </span>
                  <CategoryHeading className="text-base font-semibold">
                    {category.title}
                  </CategoryHeading>
                </div>

                <ul className="relative mt-5 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-sm text-foreground"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </article>
              </Tilt3D>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
