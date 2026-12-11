import type { ReactNode } from "react";

import { FadeIn } from "@/components/animations/FadeIn";
import { cn } from "@/lib/utils";

/* =========================================
   PAGE HEADER
   Shared introduction band for inner pages.
   Contains the page's only h1.
========================================= */

export interface PageHeaderProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

function renderTitle(title: string, highlight?: string) {
  if (!highlight || !title.includes(highlight)) {
    return title;
  }

  const index = title.indexOf(highlight);

  return (
    <>
      {title.slice(0, index)}
      <span className="gradient-text heading-strong">{highlight}</span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function PageHeader({
  eyebrow,
  title,
  highlight,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn("portfolio-container pt-6", className)}>
      <div className="tile spotlight px-6 py-12 sm:px-10 md:py-16 lg:px-14">
        <div
          aria-hidden="true"
          className="grid-background absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_80%_0%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(15_118_110/0.14),transparent)]"
        />

        <FadeIn className="flex max-w-4xl flex-col gap-5">
          <p className="tile-label">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {eyebrow}
          </p>

          <h1 className="text-[clamp(2.1rem,1.2rem+3.4vw,4.5rem)] leading-[1.02] tracking-[-0.04em]">
            {renderTitle(title, highlight)}
          </h1>

          {description ? (
            <div className="section-description">{description}</div>
          ) : null}

          {children ? (
            <div className="mt-2 flex flex-wrap gap-3">{children}</div>
          ) : null}
        </FadeIn>
      </div>
    </section>
  );
}
