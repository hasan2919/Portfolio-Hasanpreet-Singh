import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  FileText,
  Plus,
} from "lucide-react";

import { CopyEmail, LocalTime } from "@/components/bento/BentoClient";
import { ArchitectureStack3D } from "@/components/home/ArchitectureStack3D";
import { CRT_CHAPTERS, CrtSession } from "@/components/home/CrtSession";
import { HomeStage } from "@/components/home/HomeStage";
import { PixelStatement } from "@/components/home/PixelStatement";
import { ProjectShowcase3D } from "@/components/home/showcase/ProjectShowcase3D";
import { Split3D } from "@/components/sections/HeroMotion";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { contactConfig, layoutConfig } from "@/config/site";
import { academicStatus, education } from "@/data/education";
import { experiences } from "@/data/experience";
import { navigationCTA } from "@/data/navigation";
import { githubProfile, personalInfo } from "@/data/personal";
import { getFeaturedProjects } from "@/data/projects";
import { services } from "@/data/services";
import { primarySkills } from "@/data/skills";

// Wordmark lines: first name, then the rest of the name.
const [firstName, ...otherNames] = personalInfo.name.split(" ");
const lastName = otherNames.join(" ");
import {
  TERMINAL_COMMAND,
  TERMINAL_HELP,
  TERMINAL_INTRO,
  TERMINAL_PROMPT,
} from "@/components/voxel/terminalScript";

/* =========================================
   SCROLL HOMEPAGE
   One continuous scroll story:
   1. Pinned stage: masthead + desk → push into the
      monitor terminal → projects reel → black
   2. Pixel statement → pixel dissolve → serif
   3. Selected case studies
   3b. How I build (3D architecture stack)
   4. What I do (expandable service rows)
   5. Journey (experience and education)
   6. Contact
   All content comes from src/data and src/config.
========================================= */

const sectionTitle =
  "font-display text-[clamp(1.35rem,1.05rem+1.1vw,2rem)] font-bold tracking-[-0.03em] uppercase";

/* =========================================
   1. STAGE CONTENT
========================================= */

function Masthead() {
  return (
    <div className="portfolio-container pt-4 md:pt-8">
      <h1
        id="hero-heading"
        aria-label={`${personalInfo.name}, ${personalInfo.title}`}
        className="wordmark"
      >
        <span
          aria-hidden="true"
          className="flex flex-wrap justify-center gap-x-[0.28em] text-center text-[calc((100vw-2*var(--container-padding))/8.8)] md:flex-nowrap md:justify-between md:text-[min(calc((100vw-2*var(--container-padding))/13),calc(1184px/13))]"
        >
          <Split3D text={firstName} delay={0.05} className="inline-block" letterClassName="wordmark-letter" />
          <Split3D text={lastName} delay={0.35} className="inline-block" letterClassName="wordmark-letter" />
        </span>
      </h1>

      <div className="mt-6 grid gap-5 md:mt-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-start">
        <div className="micro-label hidden flex-col gap-1 text-muted lg:flex lg:pt-2">
          <span className="text-foreground">{personalInfo.title}</span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="relative flex size-1.5">
              <span className="absolute inline-flex size-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-1.5 rounded-full bg-success" />
            </span>
            {personalInfo.availability}
          </span>
        </div>
        <p className="statement mx-auto max-w-2xl text-center text-[clamp(1.35rem,1rem+1.2vw,2.2rem)]">
          I design and build production web and mobile products, from secure
          APIs to app-store releases.
        </p>
        <div className="flex flex-wrap justify-center gap-2 lg:flex-col lg:items-end">
          <ButtonLink href={navigationCTA.viewProjects.href} size="sm" rightIcon={<ArrowUpRight />}>
            {navigationCTA.viewProjects.label}
          </ButtonLink>
          <ButtonLink href={navigationCTA.hireMe.href} size="sm" variant="outline" leftIcon={<BriefcaseBusiness />}>
            {navigationCTA.hireMe.label}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

/** Core stack along the bottom of the stage (the reference's logo row). */
function StackRow() {
  return (
    <div className="portfolio-container pb-6">
      <p className="micro-label mb-3 text-muted">Core stack · Ludhiana, IST <LocalTime /></p>
      <ul aria-label="Core stack" className="tone-cycle flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {primarySkills.slice(0, 11).map((skill) => (
          <li key={skill} className="font-display text-[clamp(1rem,0.7rem+0.6vw,1.45rem)] font-bold tracking-[-0.03em] text-foreground/85 transition-colors hover:text-(--tone)">
            {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** CRT content: the terminal (same script as the 3D monitor), then
    the projects reel. HomeStage drives both while scrolling. */
function ScreenPanel() {
  return (
    <div className="relative min-h-full flex-1 font-pixel text-foreground">
      {/* Terminal */}
      <div
        data-terminal=""
        aria-hidden="true"
        className="absolute inset-0 px-[7%] py-[6%] text-[clamp(1rem,0.5rem+1.9vw,2.6rem)] leading-[1.15] static-layout:relative static-layout:hidden"
      >
        {TERMINAL_INTRO.map((line, index) => (
          <div key={line} className={index === 0 ? "" : "text-muted"}>
            {line}
          </div>
        ))}
        <div className="mt-[0.6em]">
          {TERMINAL_PROMPT} {TERMINAL_COMMAND}
        </div>
        <div className="mt-[0.5em] border-2 border-current/50 px-[0.6em] py-[0.3em]">
          {TERMINAL_HELP.map((group) => (
            <div key={group.group}>
              <div>{group.group}</div>
              {group.rows.map(([command, description]) => (
                <div key={command} className="grid grid-cols-[6em_1fr] pl-[1em]">
                  <span>{command}</span>
                  <span className="text-muted">{description}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-[0.4em]">
          {TERMINAL_PROMPT} <span className="inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-current motion-safe:animate-pulse" />
        </div>
      </div>

      {/* Session: whoami → request trace → deploy */}
      <div data-reel="" className="absolute inset-0 overflow-hidden static-layout:relative static-layout:overflow-visible">
        <div className="pointer-events-none absolute inset-x-[6%] top-[11%] z-[2] flex items-center justify-between text-[clamp(0.9rem,0.6rem+1vw,1.6rem)] static-layout:relative static-layout:inset-x-0 static-layout:px-[var(--container-padding)] static-layout:pt-10">
          <p className="flex items-center gap-[0.5em]">
            <span aria-hidden="true" className="inline-block size-[0.6em] rounded-full bg-[#ff5a5a] motion-safe:animate-pulse" />
            LIVE SESSION · HOW I SHIP
          </p>
          <p data-reel-counter="" aria-hidden="true">
            01 / {String(CRT_CHAPTERS).padStart(2, "0")}
          </p>
        </div>

        <CrtSession />
      </div>
    </div>
  );
}

/* =========================================
   3. CASE STUDIES
========================================= */

function CaseStudies() {
  const projects = getFeaturedProjects().slice(0, layoutConfig.featuredProjectLimit);
  return projects.length > 0 ? <ProjectShowcase3D projects={projects} /> : null;
}

/* =========================================
   4. WHAT I DO
   Native <details> rows: keyboard and screen
   reader accessible without extra JavaScript.
========================================= */

function WhatIDo() {
  return (
    <section aria-labelledby="services-heading" className="portfolio-container py-16 md:py-24">
      <div className="flex items-end justify-between gap-4 pb-8">
        <h2 id="services-heading" className={sectionTitle}>
          What I bring to a team
        </h2>
        <Link href="/experience" className="micro-label inline-flex items-center gap-1.5 hover:text-secondary">
          Experience <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>

      <ul className="border-b border-border">
        {services.map((service, index) => (
          <li key={service.id} className="border-t border-border">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:gap-8 md:py-8 [&::-webkit-details-marker]:hidden">
                <span className="w-8 shrink-0 font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="statement flex-1 text-[clamp(1.9rem,1.2rem+2.4vw,3.6rem)] transition-colors group-hover:text-secondary">
                  {service.title}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border transition-transform duration-300 group-open:rotate-45"
                >
                  <Plus className="size-4" />
                </span>
              </summary>

              <div className="grid gap-6 pb-10 pl-12 md:grid-cols-[1.2fr_1fr] md:pl-16">
                <p className="max-w-xl leading-relaxed text-muted">{service.description}</p>
                <ul aria-label={`${service.title} includes`} className="flex flex-wrap content-start gap-1.5">
                  {service.features.map((feature) => (
                    <li key={feature} className="rounded-full border border-border px-3 py-1 text-sm">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* =========================================
   5. JOURNEY
   Unconfirmed dates are intentionally not shown.
========================================= */

function Journey() {
  const experience = experiences[0];
  const degree = education[0];

  return (
    <section aria-labelledby="journey-heading" className="portfolio-container py-16 md:py-24">
      <h2 id="journey-heading" className={`${sectionTitle} pb-8`}>
        Journey
      </h2>

      <ol className="border-b border-border">
        {experience ? (
          <li className="grid gap-4 border-t border-border py-10 md:grid-cols-[12rem_1fr_auto] md:gap-10">
            <p className="micro-label text-muted">Experience</p>
            <div>
              <h3 className="statement text-[clamp(1.9rem,1.3rem+2vw,3.2rem)]">{experience.role}</h3>
              <p className="mt-1 font-medium text-secondary">{experience.company}</p>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted">{experience.description}</p>
            </div>
            <Link href="/experience" className="micro-label inline-flex h-fit items-center gap-1.5 hover:text-secondary">
              Details <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
        ) : null}

        {degree ? (
          <li className="grid gap-4 border-t border-border py-10 md:grid-cols-[12rem_1fr_auto] md:gap-10">
            <p className="micro-label text-muted">Education</p>
            <div>
              <h3 className="statement text-[clamp(1.9rem,1.3rem+2vw,3.2rem)]">
                {academicStatus.degree}, {academicStatus.specialization}
              </h3>
              <p className="mt-1 font-medium text-secondary">{degree.institution}</p>
              <p className="mt-4 text-muted">
                {academicStatus.currentYear} · {academicStatus.status}
              </p>
            </div>
            <Link href="/about" className="micro-label inline-flex h-fit items-center gap-1.5 hover:text-secondary">
              About me <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </li>
        ) : null}
      </ol>
    </section>
  );
}

/* =========================================
   6. CONTACT
========================================= */

function ContactCta() {
  return (
    <section aria-labelledby="contact-heading" className="portfolio-container pt-16 pb-(--section-spacing) md:pt-24">
      <div className="flex flex-col items-center gap-8 text-center">
        <p className="micro-label text-muted">{contactConfig.availability}</p>
        <h2
          id="contact-heading"
          className="font-display text-[clamp(3rem,1rem+9vw,9.5rem)] leading-[0.86] font-extrabold tracking-[-0.045em] uppercase"
        >
          Let&apos;s talk
        </h2>
        <p className="statement max-w-2xl text-[clamp(1.35rem,1rem+1.2vw,2.2rem)]">
          Hiring for a Software Development Engineer or Full-Stack role? I&apos;d like to hear about it.
        </p>
        <div className="w-full max-w-md">
          <CopyEmail email={contactConfig.email} />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact" rightIcon={<ArrowUpRight />}>
            Send a message
          </ButtonLink>
          <ButtonLink href="/resume" variant="outline" leftIcon={<FileText />}>
            View resume
          </ButtonLink>
          <ButtonLink
            href={githubProfile.url}
            target="_blank"
            variant="outline"
            leftIcon={<GitHubIcon />}
          >
            GitHub
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   PAGE
========================================= */

export function ScrollHome() {
  return (
    <>
      <HomeStage masthead={<Masthead />} footer={<StackRow />} panel={<ScreenPanel />} />
      <PixelStatement />
      <div className="bg-surface">
        <CaseStudies />
        <ArchitectureStack3D />
        <WhatIDo />
        <Journey />
        <ContactCta />
      </div>
    </>
  );
}
