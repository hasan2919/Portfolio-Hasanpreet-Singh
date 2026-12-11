import Link from "next/link";
import { ArrowUp, Mail, MapPin } from "lucide-react";

import { PuppyBuddy } from "@/components/puppy/PuppyBuddy";
import { Icon } from "@/components/ui/Icon";
import {
  brandConfig,
  contactConfig,
  siteConfig,
} from "@/config/site";
import { footerNavigation } from "@/data/navigation";
import { personalInfo } from "@/data/personal";
import { cn, getCurrentYear } from "@/lib/utils";

import { LogoMark } from "./Logo";

/* =========================================
   FOOTER
========================================= */

const linkClasses =
  "rounded-sm text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Footer() {
  const year = getCurrentYear();

  return (
    <footer className="relative mt-auto border-t border-border bg-surface print:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-60"
      />

      <div className="portfolio-container relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8">
        <div className="flex flex-col gap-5">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <LogoMark />
            <span className="font-semibold tracking-tight">
              {brandConfig.name}
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-relaxed text-muted">
            {personalInfo.title} building scalable web applications,
            secure backend systems and cross-platform mobile apps with
            React, Next.js, Node.js and React Native.
          </p>

          <ul className="flex flex-col gap-2.5 text-sm">
            <li>
              <a
                href={`mailto:${contactConfig.email}`}
                className={cn(linkClasses, "inline-flex items-center gap-2")}
              >
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                {contactConfig.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2 text-muted">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              {contactConfig.location}
            </li>
          </ul>

          {siteConfig.socialLinks.length > 0 ? (
            <ul aria-label="Social links" className="flex gap-2">
              {siteConfig.socialLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.url}
                    {...(link.url.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-input-border hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Icon name={link.icon} className="size-4" />
                    <span className="sr-only">{link.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {footerNavigation.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-4 text-xs font-semibold tracking-[0.14em] text-foreground uppercase">
              {group.title}
            </h2>
            <ul className="flex flex-col gap-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClasses}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Puppy in the free space beside "Let's connect": it
            watches the cursor. Stands on the divider line. */}
        <PuppyBuddy className="-mb-14 justify-self-center h-[210px] w-[230px] md:col-span-2 lg:absolute lg:right-[var(--container-padding)] lg:bottom-0 lg:mb-0 lg:h-[240px] lg:w-[260px]" />
      </div>

      <div className="border-t border-border">
        <div className="portfolio-container flex flex-col items-center justify-between gap-4 py-6 text-sm text-muted sm:flex-row">
          <p>
            © {year} {brandConfig.copyrightName}. All rights reserved.
          </p>

          <a
            href="#top"
            className="group inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-medium text-foreground transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Back to top
            <ArrowUp
              aria-hidden="true"
              className="size-4 transition-transform motion-safe:group-hover:-translate-y-0.5"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
