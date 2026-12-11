import { Award, ExternalLink } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { featureConfig } from "@/config/site";
import {
  certificationSection,
  certifications,
  continuousLearning,
  hasCertifications,
} from "@/data/certifications";
import { formatDate } from "@/lib/utils";

/* =========================================
   CERTIFICATIONS
   Hidden entirely when no certificates exist.
========================================= */

export function Certifications() {
  const showCertifications =
    featureConfig.enableCertifications &&
    hasCertifications;

  if (!showCertifications && certificationSection.hideWhenEmpty) {
    return null;
  }

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="section-padding"
    >
      <div className="portfolio-container">
        <ScrollReveal>
          <SectionHeading
            id="certifications-heading"
            eyebrow={certificationSection.eyebrow}
            title={certificationSection.heading}
            description={certificationSection.description}
          />
        </ScrollReveal>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((certification, index) => (
            <ScrollReveal as="li" key={certification.id} index={index}>
              <article className="surface-card flex h-full flex-col p-6">
                <Award aria-hidden="true" className="size-6 text-primary-hover" />
                <h3 className="mt-4 text-base">{certification.title}</h3>
                <p className="mt-1 text-sm text-muted">
                  {certification.issuer}
                  {formatDate(certification.issueDate)
                    ? ` · ${formatDate(certification.issueDate)}`
                    : ""}
                </p>
                {certification.credentialUrl ? (
                  <ButtonLink
                    href={certification.credentialUrl}
                    target="_blank"
                    variant="link"
                    className="mt-auto pt-4"
                    rightIcon={<ExternalLink />}
                  >
                    Verify credential
                  </ButtonLink>
                ) : null}
              </article>
            </ScrollReveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================
   CONTINUOUS LEARNING
   Learning interests, explicitly not presented
   as completed courses or certifications.
========================================= */

export function ContinuousLearning({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const ItemHeading = headingLevel === 2 ? "h3" : "h4";

  return (
    <section
      id="learning"
      aria-labelledby="learning-heading"
      className="section-padding"
    >
      <div className="portfolio-container">
        <ScrollReveal>
          <SectionHeading
            id="learning-heading"
            headingLevel={headingLevel}
            eyebrow="Continuous learning"
            title="What I'm Exploring Next"
            highlight="Exploring Next"
            description="Areas I am actively learning and growing in. These are learning interests, not completed courses or certifications."
          />
        </ScrollReveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {continuousLearning.map((item, index) => (
            <ScrollReveal as="li" key={item.id} index={index}>
              <div className="flex h-full gap-4 rounded-card border border-dashed border-input-border/60 bg-surface/60 p-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <Icon name={item.icon} className="size-5" />
                </span>
                <div>
                  <ItemHeading className="text-base font-semibold">
                    {item.title}
                  </ItemHeading>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
