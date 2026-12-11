import type { Metadata } from "next";
import { CircleCheck, FileText } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { PageHeader } from "@/components/layout/PageHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import {
  ExperienceHighlights,
  ExperienceTimelineItem,
} from "@/components/sections/Experience";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { navigationCTA } from "@/data/navigation";
import {
  experiences,
  getExperienceTechnologies,
} from "@/data/experience";
import { getProjectById } from "@/data/projects";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Experience: Software Development Engineer",
  description:
    "Professional software engineering experience of Hasanpreet Singh at Cybrik Solutions: full-stack web development, React Native mobile apps, secure REST APIs, AI integration and AWS deployments.",
  path: "/experience",
});

// Technical contributions grouped from the verified
// responsibilities in experience.ts.
const contributionAreas = [
  {
    title: "Frontend & Mobile",
    keywords: ["responsive", "React Native", "timed examination", "code splitting"],
  },
  {
    title: "Backend & Security",
    keywords: ["REST APIs", "JWT", "AI-powered"],
  },
  {
    title: "Data & Performance",
    keywords: ["database structures", "synchronization"],
  },
  {
    title: "Delivery & Operations",
    keywords: ["deployments", "production issues", "Git version control", "end-to-end"],
  },
];

export default function ExperiencePage() {
  const experience = experiences[0];
  const technologies = getExperienceTechnologies();
  const relatedProjects = ["pte-platform", "ielts-platform"]
    .map((id) => getProjectById(id))
    .filter((project) => project !== undefined);

  const groupedContributions = experience
    ? contributionAreas.map((area) => ({
        title: area.title,
        items: experience.responsibilities.filter((item) =>
          area.keywords.some((keyword) =>
            item.toLowerCase().includes(keyword.toLowerCase())
          )
        ),
      }))
    : [];

  return (
    <>
      <PageHeader
        eyebrow="Experience"
        title="Professional Experience"
        highlight="Experience"
        description="Nearly two years of building, deploying and maintaining production web and mobile applications across frontend, backend, databases and cloud infrastructure."
      >
        <ButtonLink href="/resume" variant="outline" leftIcon={<FileText />}>
          View resume
        </ButtonLink>
      </PageHeader>

      <section aria-label="Work history" className="section-padding">
        <div className="portfolio-container">
          <ol className="relative flex flex-col gap-10 before:absolute before:top-2 before:bottom-0 before:left-3.5 before:w-px before:bg-gradient-to-b before:from-primary before:to-transparent sm:before:left-[18px]">
            {experiences.map((item) => (
              <ExperienceTimelineItem key={item.id} experience={item} headingLevel={2} />
            ))}
          </ol>
        </div>
      </section>

      {groupedContributions.length > 0 ? (
        <section aria-labelledby="contributions-heading" className="section-padding border-y border-border bg-surface/40">
          <div className="portfolio-container">
            <ScrollReveal>
              <SectionHeading
                id="contributions-heading"
                eyebrow="Technical contributions"
                title="Contributions by Area"
                highlight="by Area"
              />
            </ScrollReveal>
            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {groupedContributions
                .filter((area) => area.items.length > 0)
                .map((area, index) => (
                  <ScrollReveal as="li" key={area.title} index={index}>
                    <div className="surface-card h-full p-6">
                      <h3 className="text-lg">{area.title}</h3>
                      <ul className="mt-4 flex flex-col gap-3">
                        {area.items.map((item) => (
                          <li key={item} className="flex gap-3 text-sm leading-relaxed">
                            <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-text" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </ScrollReveal>
                ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="achievements-heading" className="section-padding">
        <div className="portfolio-container">
          <ScrollReveal>
            <SectionHeading
              id="achievements-heading"
              eyebrow="Achievements"
              title="Professional Highlights"
              highlight="Highlights"
            />
          </ScrollReveal>
          <ExperienceHighlights className="mt-12 lg:grid-cols-4" />

          {relatedProjects.length > 0 ? (
            <div className="mt-12 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
              <h3 className="text-lg">Projects delivered in this role</h3>
              <ul className="mt-4 flex flex-col gap-3 sm:flex-row">
                {relatedProjects.map((project) => (
                  <li key={project.id}>
                    <ButtonLink href={`/projects/${project.slug}`} variant="outline">
                      {project.title}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-12">
            <h3 className="font-mono text-xs font-medium tracking-wide text-muted uppercase">
              Technologies used professionally
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <li key={tech} className="rounded-full border border-border bg-surface px-3 py-1 text-sm shadow-card">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CallToAction
        eyebrow="Hiring?"
        heading="Let's discuss how I can contribute to your team"
        description="Available to join immediately for Software Development Engineer and Full-Stack roles."
        primary={navigationCTA.hireMe}
        secondary={navigationCTA.viewResume}
      />
    </>
  );
}
