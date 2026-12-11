import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CircleCheck,
  ExternalLink,
  Info,
  Lightbulb,
  ListChecks,
  Mountain,
  ShieldCheck,
  Trophy,
  UserRound,
  Workflow,
} from "lucide-react";

import { FadeIn } from "@/components/animations/FadeIn";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import {
  ProjectCard,
  ProjectStatusBadge,
} from "@/components/projects/ProjectCard";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { CallToAction } from "@/components/sections/CallToAction";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { featureConfig, layoutConfig } from "@/config/site";
import {
  getProjectBySlug,
  getRelatedProjects,
  projects,
} from "@/data/projects";
import { createPageMetadata, isConfirmedValue } from "@/lib/metadata";
import { isExternalUrl } from "@/lib/utils";
import type { ProjectFlow, ProjectPoint } from "@/types";

/* =========================================
   STATIC GENERATION
========================================= */

export const dynamicParams = false;

export function generateStaticParams() {
  if (!featureConfig.enableProjectDetailPages) {
    return [];
  }

  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return createPageMetadata({
    title: `${project.title}: ${project.subtitle}`,
    description: project.description,
    path: `/projects/${project.slug}`,
    openGraphType: "article",
  });
}

/* =========================================
   LIST BLOCK
========================================= */

function DetailList({
  id,
  title,
  items,
  Icon,
  tone,
}: {
  id: string;
  title: string;
  items?: string[];
  Icon: typeof CircleCheck;
  tone: string;
}) {
  if (!items?.length) {
    return null;
  }

  return (
    <ScrollReveal className="surface-card p-6 sm:p-8">
      <section aria-labelledby={id}>
        <h2 id={id} className="flex items-center gap-3 text-xl">
          <span className={`inline-flex size-9 items-center justify-center rounded-lg ${tone}`}>
            <Icon aria-hidden="true" className="size-4.5" />
          </span>
          {title}
        </h2>
        <ul className="mt-5 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-relaxed md:text-base">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gradient-primary" />
              {item}
            </li>
          ))}
        </ul>
      </section>
    </ScrollReveal>
  );
}

/* =========================================
   LABELLED POINTS ("Test engine: ...")
========================================= */

function PointList({
  id,
  title,
  items,
  Icon,
  tone,
}: {
  id: string;
  title: string;
  items?: ProjectPoint[];
  Icon: typeof CircleCheck;
  tone: string;
}) {
  if (!items?.length) {
    return null;
  }

  return (
    <ScrollReveal className="surface-card p-6 sm:p-8">
      <section aria-labelledby={id}>
        <h2 id={id} className="flex items-center gap-3 text-xl">
          <span className={`inline-flex size-9 items-center justify-center rounded-lg ${tone}`}>
            <Icon aria-hidden="true" className="size-4.5" />
          </span>
          {title}
        </h2>
        <ul className="mt-5 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.label} className="flex gap-3 text-sm leading-relaxed md:text-base">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gradient-primary" />
              <p>
                <strong className="font-semibold text-foreground">{item.label}:</strong>{" "}
                <span className="text-muted">{item.detail}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </ScrollReveal>
  );
}

/* =========================================
   SYSTEM FLOW (numbered steps)
========================================= */

function FlowBlock({ flow }: { flow?: ProjectFlow }) {
  if (!flow?.steps.length) {
    return null;
  }

  return (
    <ScrollReveal className="surface-card p-6 sm:p-8">
      <section aria-labelledby="flow-heading">
        <h2 id="flow-heading" className="flex items-center gap-3 text-xl">
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary-hover">
            <Workflow aria-hidden="true" className="size-4.5" />
          </span>
          {flow.title}
        </h2>
        {flow.caption ? (
          <p className="mt-2 text-sm text-muted">{flow.caption}</p>
        ) : null}
        <ol className="mt-6 flex flex-col gap-0">
          {flow.steps.map((step, index) => (
            <li key={step.label} className="relative flex gap-4 pb-6 last:pb-0">
              {index < flow.steps.length - 1 ? (
                <span aria-hidden="true" className="absolute top-9 bottom-1 left-4 w-px bg-border" />
              ) : null}
              <span className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated font-mono text-xs font-semibold text-primary-hover">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="pt-1">
                <p className="font-semibold">{step.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </ScrollReveal>
  );
}

/* =========================================
   PROJECT DETAIL PAGE
========================================= */

export default async function ProjectDetailPage(
  props: PageProps<"/projects/[slug]">
) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (!project || !featureConfig.enableProjectDetailPages) {
    notFound();
  }

  const related = getRelatedProjects(
    project.slug,
    layoutConfig.relatedProjectLimit
  );

  const externalLinks = [
    { label: "Live website", url: project.liveUrl },
    { label: "Source code", url: project.githubUrl },
    { label: "Google Play", url: project.playStoreUrl },
    { label: "App Store", url: project.appStoreUrl },
  ].filter(
    (link): link is { label: string; url: string } =>
      Boolean(link.url && isExternalUrl(link.url))
  );

  const facts = [
    { label: "Type", value: project.origin },
    { label: "Role", value: project.role },
    { label: "Status", value: project.status },
    { label: "Duration", value: project.duration },
    { label: "Year", value: project.year },
  ].filter((fact) => isConfirmedValue(fact.value));

  return (
    <>
      {/* Header */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="grid-background absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_0%,black,transparent)]"
        />
        <div className="portfolio-container py-10 md:py-14">
          <ButtonLink
            href="/projects"
            variant="ghost"
            size="sm"
            className="-ml-3"
            leftIcon={<ArrowLeft />}
          >
            Back to projects
          </ButtonLink>

          <FadeIn className="mt-6 flex max-w-3xl flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectStatusBadge status={project.status} />
              {project.category.map((category) => (
                <Badge key={category} variant="outline" size="sm">
                  {category}
                </Badge>
              ))}
            </div>
            <h1 className="text-[clamp(2rem,1.4rem+2.6vw,3.25rem)]">{project.title}</h1>
            <p className="text-lg font-medium text-primary-hover">{project.subtitle}</p>
            <p className="section-description">{project.description}</p>

            {externalLinks.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-3">
                {externalLinks.map((link) => (
                  <li key={link.label}>
                    <ButtonLink
                      href={link.url}
                      target="_blank"
                      variant="outline"
                      rightIcon={<ExternalLink />}
                    >
                      {link.label}
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </FadeIn>
        </div>
      </section>

      <div className="portfolio-container section-padding grid gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-8">
          <FadeIn delay={0.1}>
            <ProjectGallery project={project} />
          </FadeIn>

          <ScrollReveal className="surface-card p-6 sm:p-8">
            <section aria-labelledby="overview-heading">
              <h2 id="overview-heading" className="text-xl">Project overview</h2>
              <p className="mt-4 leading-relaxed text-muted md:text-lg">{project.longDescription}</p>
              {project.note ? (
                <p className="mt-4 flex items-start gap-2 text-sm text-muted">
                  <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {project.note}
                </p>
              ) : null}
            </section>
          </ScrollReveal>

          <PointList
            id="built-heading"
            title="What I built"
            items={project.highlights}
            Icon={ListChecks}
            tone="bg-primary/10 text-primary-hover"
          />

          <FlowBlock flow={project.flow} />

          <PointList
            id="safeguards-heading"
            title="Safeguards"
            items={project.safeguards}
            Icon={ShieldCheck}
            tone="bg-success-soft text-success-text"
          />

          <ScrollReveal className="surface-card p-6 sm:p-8">
            <section aria-labelledby="features-heading">
              <h2 id="features-heading" className="text-xl">Key features</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature} className="flex gap-3 rounded-xl bg-surface-elevated p-3 text-sm">
                    <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-text" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          </ScrollReveal>

          <div className="grid gap-8 xl:grid-cols-2">
            <DetailList
              id="challenges-heading"
              title="Challenges"
              items={project.challenges}
              Icon={Mountain}
              tone="bg-warning-soft text-warning-text"
            />
            <DetailList
              id="solutions-heading"
              title="Solutions"
              items={project.solutions}
              Icon={Lightbulb}
              tone="bg-primary/10 text-primary-hover"
            />
          </div>

          <DetailList
            id="achievements-heading"
            title="Achievements"
            items={project.achievements}
            Icon={Trophy}
            tone="bg-success-soft text-success-text"
          />
        </div>

        {/* Sidebar */}
        <aside aria-label="Project details" className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card p-6">
            <h2 className="flex items-center gap-2 text-base">
              <UserRound aria-hidden="true" className="size-4 text-primary-hover" />
              Project details
            </h2>
            <dl className="mt-4 flex flex-col divide-y divide-border">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                  <dt className="text-xs text-muted uppercase tracking-wide">{fact.label}</dt>
                  <dd className="font-medium">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {project.technologies.length > 0 ? (
            <div className="surface-card p-6">
              <h2 className="text-base">Technologies</h2>
                <ul className="tone-cycle mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech}>
                      <Badge variant="tone">{tech}</Badge>
                    </li>
                  ))}
                </ul>
            </div>
          ) : null}

          <div className="rounded-card border border-transparent bg-[#7a27f8] p-6 text-white shadow-glow">
            <h2 className="text-base text-white">Hiring for a role like this?</h2>
            <p className="mt-2 text-sm text-white/90">
              I&apos;m open to Software Development Engineer and Full-Stack
              roles and can join immediately.
            </p>
            <ButtonLink
              href="/contact?type=job"
              className="mt-4 bg-none bg-white text-[#0d0a17] shadow-none hover:bg-white/90 hover:filter-none"
              fullWidth
            >
              Contact me about a role
            </ButtonLink>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="border-t border-border bg-surface/40 section-padding">
          <div className="portfolio-container">
            <h2 id="related-heading" className="section-heading">Related projects</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <ScrollReveal as="li" key={item.id} index={index}>
                  <ProjectCard project={item} />
                </ScrollReveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <div className={related.length > 0 ? "bg-surface/40" : "pt-2"}>
        <CallToAction
          heading="Explore more of my work"
          description="See all projects, view my resume, or get in touch about a role."
          primary={{ label: "All projects", href: "/projects" }}
          secondary={{ label: "Contact me", href: "/contact" }}
        />
      </div>
    </>
  );
}
