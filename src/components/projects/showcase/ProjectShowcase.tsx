import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/ui/Icon";
import { screenshotSizes } from "@/data/projects";
import {
  showcaseKindLabel,
  showcaseProjects,
  type ShowcaseLink,
  type ShowcaseMedia,
  type ShowcaseProject,
} from "@/data/showcase";
import { cn } from "@/lib/utils";

import { ScreenshotGallery } from "./ScreenshotGallery";

/* =========================================
   PROJECT SHOWCASE
   A vertical, editorial list: one project per
   block, alternating sides, with every fact
   visible without interaction.

   Server component: no client JavaScript.
   Reveals and the subtle parallax use CSS
   scroll-driven animations (see .showcase-*
   in globals.css). Content is visible by
   default, so browsers without support, and
   reduced-motion users, see it immediately.
========================================= */

const KIND_ICON: Record<ShowcaseProject["kind"], string> = {
  system: "Layers",
  web: "Monitor",
  mobile: "Smartphone",
  ecommerce: "ShoppingCart",
};

const LINK_ICON: Record<ShowcaseLink["kind"], string> = {
  "case-study": "ArrowUpRight",
  live: "Globe",
  github: "GitHub",
  store: "Smartphone",
};

export type ProjectShowcaseProps = {
  /** Section heading id (unique per page). */
  headingId?: string;
  /** Heading level for the section title. */
  headingLevel?: 2 | 1;
  /** Preload the first screenshot (true when it is above the fold). */
  preloadFirst?: boolean;
  /** Hide the section heading (when the page already has one). */
  showHeading?: boolean;
};

export function ProjectShowcase({
  headingId = "projects-heading",
  headingLevel = 2,
  preloadFirst = false,
  showHeading = true,
}: ProjectShowcaseProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const projects = showcaseProjects;
  const kinds = Array.from(new Set(projects.map((project) => showcaseKindLabel[project.kind])));

  return (
    <section
      id="projects"
      aria-labelledby={showHeading ? headingId : undefined}
      aria-label={showHeading ? undefined : "Projects"}
      className={cn("showcase relative", showHeading ? "py-20 sm:py-28" : "pt-4 pb-20 sm:pb-28")}
    >
      <div className="portfolio-container">
        {showHeading ? (
          <header className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow">Selected work</p>
              <Heading id={headingId} className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,1.6rem+3.4vw,4.6rem)] leading-[0.98] font-bold tracking-[-0.04em] text-foreground">
                Projects I&apos;ve built and shipped
              </Heading>
            </div>
            <div className="lg:pb-2">
              <p className="max-w-md text-base leading-relaxed text-muted">
                Production platforms built at Cybrik Solutions and independent products, across web, mobile and full-stack systems. Each project lists my role, the stack and the key features.
              </p>
              <ul aria-label="Project types" className="mt-5 flex flex-wrap gap-2">
                {kinds.map((kind) => (
                  <li key={kind} className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[0.7rem] tracking-wide text-muted uppercase">
                    {kind}
                  </li>
                ))}
              </ul>
            </div>
          </header>
        ) : null}

        {/* Project index: jump links */}
        <nav aria-label="Project index" className={cn(showHeading ? "mt-8" : "border-b border-border pb-6")}>
          <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((project, index) => (
              <li key={project.id}>
                <a
                  href={`#project-${project.id}`}
                  className="group flex items-baseline gap-3 rounded-control py-1.5 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="font-mono text-xs text-accent-text">{String(index + 1).padStart(2, "0")}</span>
                  <span className="truncate border-b border-transparent group-hover:border-current">{project.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <ol className="mt-14 flex flex-col gap-24 sm:mt-20 sm:gap-32">
          {projects.map((project, index) => (
            <ProjectBlock
              key={project.id}
              project={project}
              index={index}
              preload={preloadFirst && index === 0}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- One project ---------- */

function ProjectBlock({
  project,
  index,
  preload,
}: {
  project: ShowcaseProject;
  index: number;
  preload: boolean;
}) {
  // Every project uses the same two-column layout, so no single image dominates.
  const featured = false;
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, "0");
  const titleId = `project-${project.id}-title`;

  return (
    <li id={`project-${project.id}`} className="scroll-mt-28">
      <article aria-labelledby={titleId} className="showcase-block">
        {/* DOM order is header → media → details, so on small screens the
            name and summary come first. On desktop the media spans both
            rows beside the text (alternating sides). */}
        <div
          className={cn(
            "grid items-start gap-8 lg:gap-x-14 lg:gap-y-8",
            !featured && "lg:grid-cols-12 lg:grid-rows-[auto_1fr]"
          )}
        >
          <div
            className={cn(
              "showcase-content min-w-0",
              !featured && "lg:col-span-5 lg:row-start-1",
              !featured && (flip ? "lg:col-start-1" : "lg:col-start-8")
            )}
          >
            <ProjectHeader project={project} number={number} titleId={titleId} featured={featured} />
          </div>

          <div
            className={cn(
              "showcase-media min-w-0",
              !featured && "lg:sticky lg:top-28 lg:col-span-7 lg:row-span-2 lg:row-start-1 lg:self-start",
              !featured && (flip ? "lg:col-start-6" : "lg:col-start-1")
            )}
          >
            <Media media={project.media} title={project.title} preload={preload} featured={featured} />
          </div>

          <div
            className={cn(
              "showcase-content min-w-0",
              !featured && "lg:col-span-5 lg:row-start-2",
              !featured && (flip ? "lg:col-start-1" : "lg:col-start-8")
            )}
          >
            <div className={cn("grid gap-8", featured && "lg:grid-cols-3 lg:gap-10")}>
              <Facts project={project} />
              <List title="What I did" items={project.responsibilities} />
              <List title="Key features" items={project.features} compact />
            </div>

            <div className={cn("mt-8 flex flex-col gap-6", featured && "lg:flex-row lg:items-end lg:justify-between")}>
              <Stack items={project.stack} />
              {project.links.length > 0 ? <Links links={project.links} title={project.title} /> : null}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

function ProjectHeader({
  project,
  number,
  titleId,
  featured,
}: {
  project: ShowcaseProject;
  number: string;
  titleId: string;
  featured: boolean;
}) {
  return (
    <div className={cn(featured && "lg:grid lg:grid-cols-[auto_1fr] lg:gap-10")}>
      <p aria-hidden="true" className="showcase-number font-display text-[clamp(3rem,2rem+3vw,5rem)] leading-none font-bold tracking-[-0.05em]">
        {number}
      </p>
      <div className={cn("mt-4", featured && "lg:mt-0")}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
            <Icon name={KIND_ICON[project.kind]} className="size-3.5" />
            {showcaseKindLabel[project.kind]}
          </span>
          {project.status ? <Status status={project.status} /> : null}
        </div>
        <p className="mt-4 font-mono text-xs tracking-[0.14em] text-muted uppercase">{project.category}</p>
        <h3 id={titleId} className="mt-2 font-display text-[clamp(1.9rem,1.4rem+2vw,3rem)] leading-[1.02] font-bold tracking-[-0.035em] text-foreground">
          {project.title}
        </h3>
        <p className={cn("mt-4 text-base leading-relaxed text-muted sm:text-[1.05rem]", featured && "max-w-3xl")}>
          {project.summary}
        </p>
      </div>
    </div>
  );
}

function Status({ status }: { status: NonNullable<ShowcaseProject["status"]> }) {
  const inProgress = status === "In Development";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        inProgress ? "border-warning/40 text-warning-text" : "border-success/40 text-success-text"
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", inProgress ? "bg-warning" : "bg-success")} />
      <span className="sr-only">Status: </span>
      {status}
    </span>
  );
}

function Facts({ project }: { project: ShowcaseProject }) {
  return (
    <dl className="grid gap-4 self-start rounded-card border border-border bg-surface p-5">
      <div>
        <dt className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">My role</dt>
        <dd className="mt-1 font-semibold text-foreground">{project.role}</dd>
      </div>
      <div>
        <dt className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">Context</dt>
        <dd className="mt-1 text-foreground">{project.context}</dd>
      </div>
    </dl>
  );
}

function List({ title, items, compact }: { title: string; items: string[]; compact?: boolean }) {
  return (
    <div>
      <h4 className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">{title}</h4>
      <ul className={cn("mt-3 flex flex-col", compact ? "gap-2" : "gap-2.5")}>
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[0.95rem] leading-snug text-foreground/90">
            <span aria-hidden="true" className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">Tech stack</h4>
      <ul aria-label="Technologies" className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-sm text-foreground">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Links({ links, title }: { links: ShowcaseLink[]; title: string }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {links.map((link, index) => {
        const external = link.kind !== "case-study";
        const className = cn(
          "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          index === 0
            ? "bg-primary text-primary-foreground hover:bg-primary-hover"
            : "border border-input-border text-foreground hover:bg-surface-elevated"
        );
        const content = (
          <>
            {link.label}
            <Icon name={LINK_ICON[link.kind]} className="size-4" />
          </>
        );
        return (
          <li key={link.href}>
            {external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={`${link.label}: ${title} (opens in a new tab)`}>
                {content}
              </a>
            ) : (
              <Link href={link.href} className={className} aria-label={`${link.label}: ${title}`}>
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Media ---------- */

function Media({
  media,
  title,
  preload,
  featured,
}: {
  media: ShowcaseMedia;
  title: string;
  preload: boolean;
  featured: boolean;
}) {
  if (media.type === "phone") return <PhonePair media={media} title={title} />;

  return (
    <ScreenshotGallery
      title={title}
      frame={media.frame !== "none"}
      preload={preload}
      heroSizes={featured ? "(min-width: 1280px) 1200px, 94vw" : "(min-width: 1024px) 56vw, 94vw"}
      thumbSizes={featured ? "(min-width: 1280px) 220px, 30vw" : "(min-width: 1024px) 14vw, 30vw"}
      columns={thumbColumns(media.images.filter((image, i) => i > 0 && !image.phone).length)}
      images={media.images.map((image) => ({
        ...image,
        size: image.size ?? screenshotSizes[image.src] ?? [16, 10],
      }))}
    />
  );
}

/* Two phones. Real screenshots when provided; otherwise a clearly
   graphic placeholder (app name and platforms), never a fake UI. */
function PhonePair({ media, title }: { media: Extract<ShowcaseMedia, { type: "phone" }>; title: string }) {
  const screens = media.screens.slice(0, 2);
  return (
    <figure className="showcase-stage showcase-phones relative mx-auto flex max-w-xl items-end justify-center gap-5 rounded-panel border border-border bg-surface px-6 pt-12 pb-0 sm:gap-8 sm:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-panel bg-[radial-gradient(70%_60%_at_50%_100%,var(--accent-soft),transparent_70%)]" />
      {[0, 1].map((slot) => (
        <div
          key={slot}
          className={cn(
            "showcase-phone relative w-[42%] max-w-[230px] rounded-[2.2rem] border-[7px] border-[#0f1726] bg-[#0f1726] shadow-elevated",
            slot === 0 ? "mb-0" : "mb-10 sm:mb-14"
          )}
        >
          <span aria-hidden="true" className="absolute top-2 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0f1726]" />
          <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.7rem] bg-surface-elevated">
            {screens[slot] ? (
              <Image src={screens[slot].src} alt={screens[slot].alt} fill sizes="(min-width: 1024px) 230px, 40vw" className="object-cover object-top" />
            ) : (
              <PhoneCover title={title} platform={media.platforms[slot] ?? media.platforms[0]} />
            )}
          </div>
        </div>
      ))}
      <figcaption className="sr-only">
        {screens.length > 0 ? `${title} screenshots` : `${title}, available on ${media.platforms.join(" and ")}`}
      </figcaption>
    </figure>
  );
}

function PhoneCover({ title, platform }: { title: string; platform: string }) {
  return (
    <div aria-hidden="true" className="flex size-full flex-col items-center justify-center gap-4 bg-[linear-gradient(160deg,#10223a_0%,#0c3b3a_100%)] p-4 text-center text-white">
      <span className="grid size-14 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
        <Icon name="Smartphone" className="size-7" />
      </span>
      <span className="font-display text-sm leading-tight font-bold">{title.replace(" Mobile Applications", "")}</span>
      <span className="rounded-full border border-white/25 px-3 py-1 font-mono text-[0.65rem] tracking-[0.16em] uppercase">{platform}</span>
      <span className="font-mono text-[0.6rem] tracking-[0.14em] text-white/60 uppercase">React Native</span>
    </div>
  );
}

/* Pick a column count that fills every row (no lone thumbnail). */
function thumbColumns(count: number) {
  if (count === 2 || count === 4) return "grid-cols-2";
  if (count % 3 === 0 || count === 5) return "grid-cols-3";
  return "grid-cols-3 sm:grid-cols-4";
}
