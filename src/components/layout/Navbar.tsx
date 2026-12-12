"use client";

import { useRef, useState } from "react";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Menu } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import {
  isNavigationActive,
  navigation,
  navigationConfig,
} from "@/data/navigation";
import { githubProfile } from "@/data/personal";
import { useIsScrolled } from "@/hooks/useIsScrolled";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
// The menu (and its animation library) is only
// downloaded once a visitor reaches for the button.
const loadMobileMenu = () => import("./MobileMenu").then((module) => module.MobileMenu);
const MobileMenu = dynamic(loadMobileMenu, { ssr: false });

/* =========================================
   NAVBAR
========================================= */

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const isScrolled = useIsScrolled(8);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [menuWanted, setMenuWanted] = useState(false);

  const prepareMenu = () => {
    if (!menuWanted) {
      void loadMobileMenu();
      setMenuWanted(true);
    }
  };

  // Close the menu on any route change, including
  // browser Back/Forward (not only on link clicks).
  const [menuPathname, setMenuPathname] = useState(pathname);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  return (
    <header
      className={cn(
        "top-0 z-50 w-full px-3 pt-3 sm:px-4 print:hidden",
        navigationConfig.sticky ? "sticky" : "relative"
      )}
    >
      {/* Floating pill navigation */}
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 rounded-full border pr-2 pl-4 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-5",
          isScrolled || isMenuOpen
            ? "glass-surface border-foreground/10 shadow-elevated"
            : "border-foreground/10 bg-background/40"
        )}
      >
        <Logo />

        <ul className="tone-cycle hidden items-center gap-0.5 lg:flex">
          {navigation.map((item) => {
            const isActive = isNavigationActive(
              pathname,
              item.href
            );

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-9 items-center rounded-full px-3.5 text-[0.92rem] font-medium transition-colors duration-200",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive
                      ? "bg-foreground/10 text-foreground"
                      : "text-foreground/70 hover:text-(--tone)"
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span aria-hidden="true" className="spectrum-line absolute inset-x-3.5 bottom-1 rounded-full" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={githubProfile.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden size-10 items-center justify-center rounded-full border border-foreground/10 text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
          >
            <GitHubIcon className="size-[1.05rem]" />
            <span className="sr-only">GitHub profile (opens in a new tab)</span>
          </a>

          {navigationConfig.showResumeButton ? (
            <ButtonLink
              href={navigationConfig.resumeButton.href}
              size="md"
              variant="primary"
              className="hidden lg:inline-flex"
              leftIcon={<FileText />}
              aria-current={
                isNavigationActive(
                  pathname,
                  navigationConfig.resumeButton.href
                )
                  ? "page"
                  : undefined
              }
            >
              {navigationConfig.resumeButton.label}
            </ButtonLink>
          ) : null}

          <button
            ref={menuButtonRef}
            type="button"
            onPointerEnter={prepareMenu}
            onTouchStart={prepareMenu}
            onFocus={prepareMenu}
            onClick={() => {
              prepareMenu();
              setIsMenuOpen(true);
            }}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            className="inline-flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
            <span className="sr-only">Open navigation menu</span>
          </button>
        </div>
      </nav>

      {menuWanted ? (
        <MobileMenu
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          returnFocusRef={menuButtonRef}
          pathname={pathname}
        />
      ) : null}
    </header>
  );
}
