import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  Clock,
  Mail,
  MapPin,
} from "lucide-react";

import { FadeIn } from "@/components/animations/FadeIn";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { enquiryOptions } from "@/components/sections/Contact";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { contactConfig } from "@/config/site";
import { githubProfile } from "@/data/personal";
import { getEnquiryTypeFromQuery } from "@/data/navigation";
import { isContactSubmissionReady } from "@/lib/contact-readiness";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Contact",
  description:
    "Contact Hasanpreet Singh about Software Development Engineer and Full-Stack roles. Based in Ludhiana, Punjab, India and available to join immediately.",
  path: "/contact",
});

export default async function ContactPage(props: PageProps<"/contact">) {
  const searchParams = await props.searchParams;
  const rawType = searchParams.type;
  const enquiryType = getEnquiryTypeFromQuery(
    Array.isArray(rawType) ? rawType[0] : rawType
  );

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's Work Together"
        highlight="Work Together"
        description="Hiring for a Software Development Engineer or Full-Stack role? Send a message and I'll get back to you."
      />

      <section aria-label="Contact options" className="section-padding">
        <div className="portfolio-container grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <FadeIn className="flex flex-col gap-6">
            <div className="surface-card p-6">
              <h2 className="text-lg">Contact information</h2>
              <dl className="mt-5 flex flex-col gap-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-hover">
                    <Mail aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${contactConfig.email}`}
                        className="font-medium break-all hover:text-primary-hover"
                      >
                        {contactConfig.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-hover">
                    <GitHubIcon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">GitHub</dt>
                    <dd>
                      <a
                        href={githubProfile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium break-all hover:text-primary-hover"
                      >
                        github.com/{githubProfile.username}
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-hover">
                    <MapPin aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <dt className="text-sm text-muted">Location</dt>
                    <dd className="font-medium">{contactConfig.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-text">
                    <CalendarCheck aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <dt className="text-sm text-muted">Availability</dt>
                    <dd className="font-medium">{contactConfig.availability}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                    <Clock aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <dt className="text-sm text-muted">Time zone</dt>
                    <dd className="font-medium">India Standard Time (IST, UTC+5:30)</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="mb-3 font-mono text-xs font-medium tracking-wide text-muted uppercase">
                I&apos;m open to
              </h2>
              <ul className="flex flex-col gap-3">
                {enquiryOptions.map(({ id, title, description, href, Icon }) => (
                  <li key={id}>
                    <Link
                      href={href}
                      scroll={false}
                      className="group flex items-start gap-4 rounded-card border border-border bg-surface p-4 transition-[border-color,box-shadow] hover:border-input-border hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary-hover" />
                      <span className="flex-1">
                        <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                          {title}
                          <ArrowUpRight aria-hidden="true" className="size-4 text-muted" />
                        </span>
                        <span className="mt-1 block text-sm text-muted">{description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="surface-card p-6 sm:p-8">
              <h2 className="text-2xl">Send a message</h2>
              <p className="mt-2 text-sm text-muted">
                Tell me about the role and the team. The more detail, the better
                I can respond.
              </p>
              <div className="mt-6">
                <ContactForm
                  key={enquiryType ?? "default"}
                  initialEnquiryType={enquiryType}
                  submissionEnabled={isContactSubmissionReady()}
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
