"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
  type RefObject,
} from "react";

import { createPortal } from "react-dom";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Mail, X } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { contactConfig, featureConfig } from "@/config/site";
import {
  isNavigationActive,
  mobileNavigation,
  navigationCTA,
  navigationConfig,
} from "@/data/navigation";
import { githubProfile } from "@/data/personal";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";

/* =========================================
   MOBILE MENU
   Modal dialog with focus trap, Escape to close,
   body scroll locking and focus restoration.
========================================= */

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  pathname: string;
}

const subscribeToNothing = () => () => {};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileMenu({
  isOpen,
  onClose,
  returnFocusRef,
  pathname,
}: MobileMenuProps) {
  // Rendered in a portal: the sticky header uses
  // backdrop-filter, which would otherwise become the
  // containing block of this fixed-position dialog.
  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const { closeOnEscape, closeOnNavigation, lockBodyScroll } =
    navigationConfig.mobileMenu;

  // Body scroll lock and initial focus.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const returnTarget = returnFocusRef.current;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;

    if (lockBodyScroll) {
      const scrollbarWidth =
        window.innerWidth - documentElement.clientWidth;

      body.style.overflow = "hidden";

      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    closeButtonRef.current?.focus();

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      returnTarget?.focus();
    };
  }, [isOpen, lockBodyScroll, returnFocusRef]);

  // Close if the viewport grows to desktop size.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const query = window.matchMedia("(min-width: 1024px)");

    const handleChange = () => {
      if (query.matches) {
        onClose();
      }
    };

    query.addEventListener("change", handleChange);

    return () => query.removeEventListener("change", handleChange);
  }, [isOpen, onClose]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && closeOnEscape) {
      event.stopPropagation();
      onClose();
      return;
    }

    if (event.key !== "Tab" || !panelRef.current) {
      return;
    }

    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
    ).filter((element) => !element.hasAttribute("disabled"));

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleNavigate = () => {
    if (closeOnNavigation) {
      onClose();
    }
  };

  if (!isHydrated) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <div
          data-lenis-prevent=""
          className="fixed inset-0 z-60 lg:hidden"
          onKeyDown={handleKeyDown}
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[#0b0c0f]/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={navigationConfig.mobileMenu.title}
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto border-l border-border bg-background shadow-elevated"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-(--navbar-height) items-center justify-between border-b border-border px-5">
              <Logo onNavigate={handleNavigate} />

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-5" />
                <span className="sr-only">Close navigation menu</span>
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 px-5 py-6">
              <ul className="flex flex-col gap-1">
                {mobileNavigation.map((item, index) => {
                  const isActive = isNavigationActive(
                    pathname,
                    item.href
                  );

                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 + index * 0.03,
                        duration: 0.25,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={handleNavigate}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-control px-4 py-3 text-base font-medium transition-colors",
                          "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring",
                          isActive
                            ? "bg-primary/10 text-primary-hover"
                            : "text-foreground hover:bg-surface-elevated"
                        )}
                      >
                        {item.label}
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-gradient-primary"
                          />
                        ) : null}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-4 border-t border-border px-5 py-6">
              {featureConfig.enableThemeToggle ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted">
                    Theme
                  </span>
                  <ThemeToggle />
                </div>
              ) : null}

              <ButtonLink
                href={navigationCTA.hireMe.href}
                onClick={handleNavigate}
                fullWidth
                rightIcon={<ArrowUpRight />}
              >
                {navigationCTA.hireMe.label}
              </ButtonLink>

              <a
                href={`mailto:${contactConfig.email}`}
                className="inline-flex items-center justify-center gap-2 rounded-control text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Mail aria-hidden="true" className="size-4" />
                {contactConfig.email}
              </a>

              <a
                href={githubProfile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-control text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <GitHubIcon className="size-4" />
                github.com/{githubProfile.username}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
