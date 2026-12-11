import type { ReactNode } from "react";

import { ArrowUpRight } from "lucide-react";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ButtonLink } from "@/components/ui/Button";

/* =========================================
   CALL TO ACTION BANNER
========================================= */

interface CTAButton {
  label: string;
  href: string;
}

export interface CallToActionProps {
  eyebrow?: string;
  heading: string;
  description: ReactNode;
  primary: CTAButton;
  secondary?: CTAButton;
  headingId?: string;
}

export function CallToAction({
  eyebrow,
  heading,
  description,
  primary,
  secondary,
  headingId = "cta-heading",
}: CallToActionProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="portfolio-container pb-(--section-spacing)"
    >
      <ScrollReveal>
        <div className="relative isolate overflow-hidden rounded-panel border border-white/10 bg-[#120d20] px-6 py-12 text-white shadow-elevated sm:px-10 md:py-16 lg:px-16">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_80%_at_100%_0%,rgb(155_107_255/0.3),transparent),radial-gradient(ellipse_50%_70%_at_0%_100%,rgb(169_155_255/0.3),transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          />

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              {eyebrow ? (
                <p className="eyebrow mb-4 text-[#cbb8ff]">
                  {eyebrow}
                </p>
              ) : null}
              <h2
                id={headingId}
                className="text-[clamp(2rem,1.2rem+2.8vw,3.75rem)] leading-[1.05] font-light tracking-[-0.035em] text-[#f1f1ec]"
              >
                {heading}
              </h2>
              <div className="mt-4 text-base leading-relaxed text-[#9b9ea8] md:text-lg">
                {description}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <ButtonLink
                href={primary.href}
                size="lg"
                rightIcon={<ArrowUpRight />}
              >
                {primary.label}
              </ButtonLink>
              {secondary ? (
                <ButtonLink
                  href={secondary.href}
                  size="lg"
                  variant="outline"
                  className="border-white/25 bg-transparent text-white hover:border-white/50 hover:bg-white/10"
                >
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
