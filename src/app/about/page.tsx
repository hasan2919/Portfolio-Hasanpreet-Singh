import type { Metadata } from "next";
import Image from "next/image";
import { BriefcaseBusiness, FileText, Mail, MapPin } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContinuousLearning } from "@/components/sections/Certifications";
import { CallToAction } from "@/components/sections/CallToAction";
import { Education } from "@/components/sections/Education";
import { Skills } from "@/components/sections/Skills";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contactConfig } from "@/config/site";
import { navigationCTA } from "@/data/navigation";
import {
  aboutMe,
  careerObjectives,
  personalInfo,
  portfolioStats,
} from "@/data/personal";
import { developmentPrinciples } from "@/data/services";
import { coreExpertise } from "@/data/skills";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "About: Software Engineer & Full-Stack Developer",
  description:
    "About Hasanpreet Singh, a Full-Stack Software Development Engineer with nearly two years of experience building production web and mobile applications with React, Next.js, Node.js and React Native.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About me"
        title={aboutMe.heading}
        highlight="Real-World Software"
        description={personalInfo.tagline}
      >
        <ButtonLink href={navigationCTA.hireMe.href} leftIcon={<BriefcaseBusiness />}>
          {navigationCTA.hireMe.label}
        </ButtonLink>
        <ButtonLink href="/resume" variant="outline" leftIcon={<FileText />}>
          View resume
        </ButtonLink>
      </PageHeader>

      {/* Introduction */}
      <section aria-labelledby="intro-heading" className="section-padding">
        <div className="portfolio-container grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <ScrollReveal>
            <h2 id="intro-heading" className="text-2xl md:text-3xl">
              My story
            </h2>
            <div className="mt-6 text-base leading-relaxed text-muted md:text-lg">
              {aboutMe.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal index={1}>
            <aside aria-label="Quick facts" className="surface-card sticky top-24 p-6">
              <div className="flex items-center gap-4">
                <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-elevated sm:w-28">
                  <Image
                    src={personalInfo.profileImage}
                    alt={`Portrait of ${personalInfo.name}`}
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <p className="text-lg font-bold leading-tight">{personalInfo.name}</p>
                  <p className="mt-1 text-sm text-muted">{personalInfo.title}</p>
                </div>
              </div>
              <h2 className="mt-6 border-t border-border pt-5 text-lg">Quick facts</h2>
              <dl className="mt-5 grid grid-cols-2 gap-4">
                {portfolioStats.map((stat) => (
                  <div key={stat.id} className="flex flex-col-reverse rounded-xl bg-surface-elevated p-4">
                    <dt className="mt-1 text-xs text-muted">{stat.label}</dt>
                    <dd className="text-xl font-bold">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-5 flex flex-col gap-3 border-t border-border pt-5 text-sm">
                <li className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4 text-primary-hover" />
                  {contactConfig.location}
                </li>
                <li className="flex items-center gap-2">
                  <Mail aria-hidden="true" className="size-4 text-primary-hover" />
                  <a href={`mailto:${contactConfig.email}`} className="break-all hover:text-primary-hover">
                    {contactConfig.email}
                  </a>
                </li>
              </ul>
              <p className="mt-5 font-mono text-xs tracking-wide text-muted uppercase">
                Interests
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {aboutMe.interests.map((interest) => (
                  <li key={interest} className="rounded-full border border-border px-2.5 py-1 text-xs">
                    {interest}
                  </li>
                ))}
              </ul>
            </aside>
          </ScrollReveal>
        </div>
      </section>

      {/* Career objectives */}
      <section aria-labelledby="objectives-heading" className="section-padding border-y border-border bg-surface/40">
        <div className="portfolio-container grid gap-10 lg:grid-cols-2 lg:items-center">
          <ScrollReveal>
            <SectionHeading
              id="objectives-heading"
              eyebrow="Career objectives"
              title="What I'm Looking For"
              highlight="Looking For"
              description={careerObjectives.description}
            />
          </ScrollReveal>
          <ScrollReveal index={1}>
            <div className="surface-card p-6 sm:p-8">
              <h3 className="text-base">Preferred roles</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {careerObjectives.preferredRoles.map((role) => (
                  <li key={role} className="flex items-center gap-3 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-sm font-medium">
                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-gradient-primary" />
                    {role}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-success-text">
                {careerObjectives.immediateJoiner ? "Available to join immediately." : null}
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Engineering expertise */}
      <section aria-labelledby="expertise-heading" className="section-padding">
        <div className="portfolio-container">
          <ScrollReveal>
            <SectionHeading
              id="expertise-heading"
              eyebrow="Engineering expertise"
              title="Where I Add the Most Value"
              highlight="Most Value"
            />
          </ScrollReveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {coreExpertise.map((item, index) => (
              <ScrollReveal as="li" key={item.id} index={index}>
                <div className="surface-card h-full p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Skills */}
      <section aria-labelledby="about-skills-heading" className="section-padding border-y border-border bg-surface/40">
        <div className="portfolio-container">
          <ScrollReveal>
            <SectionHeading
              id="about-skills-heading"
              eyebrow="Technical skills"
              title="My Technical Toolkit"
              highlight="Toolkit"
            />
          </ScrollReveal>
          <div className="mt-10">
            <Skills showHeading={false} />
          </div>
        </div>
      </section>

      <Education />

      {/* Engineering principles */}
      <section aria-labelledby="principles-heading" className="section-padding border-y border-border bg-surface/40">
        <div className="portfolio-container">
          <ScrollReveal>
            <SectionHeading
              id="principles-heading"
              eyebrow="How I work"
              title="Engineering Principles"
              highlight="Principles"
            />
          </ScrollReveal>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {developmentPrinciples.map((principle, index) => (
              <ScrollReveal as="li" key={principle.id} index={index}>
                <div className="flex h-full gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-hover">
                    <Icon name={principle.icon} className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-base">{principle.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{principle.description}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </section>

      <ContinuousLearning />

      <CallToAction
        eyebrow="Let's talk"
        heading="Looking for a dedicated software engineer?"
        description="I'm available to join immediately and open to full-time Software Development Engineer and Full-Stack roles."
        primary={navigationCTA.hireMe}
        secondary={navigationCTA.viewProjects}
      />
    </>
  );
}
