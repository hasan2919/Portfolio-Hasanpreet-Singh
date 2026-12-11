import type { Metadata } from "next";
import { ArrowLeft, FolderOpen, Mail } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="relative isolate flex flex-1 items-center overflow-hidden">
      <div
        aria-hidden="true"
        className="grid-background absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]"
      />

      <div className="portfolio-container flex flex-col items-center py-20 text-center md:py-28">
        <p
          aria-hidden="true"
          className="gradient-text font-mono text-[clamp(5rem,3rem+10vw,9rem)] leading-none font-bold tracking-tighter"
        >
          404
        </p>
        <h1 className="mt-6 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)]">
          This page could not be found
        </h1>
        <p className="mt-4 max-w-md text-muted">
          The page you are looking for may have moved or never existed.
          Here are some helpful places to continue.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" leftIcon={<ArrowLeft />}>
            Back to home
          </ButtonLink>
          <ButtonLink href="/projects" variant="outline" leftIcon={<FolderOpen />}>
            View projects
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost" leftIcon={<Mail />}>
            Contact me
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
