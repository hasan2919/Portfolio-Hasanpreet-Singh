import type {
  ComponentPropsWithRef,
  ReactNode,
} from "react";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

/* =========================================
   BUTTON TYPES
========================================= */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "link";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

interface ButtonContentProps {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export interface ButtonProps
  extends ComponentPropsWithRef<"button">,
    ButtonStyleProps,
    ButtonContentProps {
  isLoading?: boolean;
  /** Visible text while loading. Defaults to the button content. */
  loadingText?: string;
}

export interface ButtonLinkProps
  extends Omit<ComponentPropsWithRef<"a">, "href">,
    ButtonStyleProps,
    ButtonContentProps {
  href: string;
}

/* =========================================
   BUTTON STYLES
========================================= */

const baseClasses =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold tracking-[0.06em] uppercase whitespace-nowrap select-none " +
  "transition-[color,background-color,border-color,box-shadow,opacity] duration-200 ease-out-soft " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
  "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60";

const variantClasses: Record<ButtonVariant, string> = {
  // Metallic champagne fill (see .metal-fill in globals.css).
  primary:
    "metal-fill",
  secondary:
    "bg-secondary text-secondary-foreground shadow-card hover:bg-secondary-hover",
  outline:
    "border border-foreground/15 bg-surface/40 text-foreground hover:border-foreground/35 hover:bg-surface-elevated",
  ghost:
    "bg-transparent text-foreground hover:bg-surface-elevated",
  danger:
    "bg-danger text-danger-foreground shadow-card hover:bg-danger-text",
  // primary-hover is the accessible link color in dark mode
  // (#3B82F6 is below 4.5:1 on elevated surfaces).
  link:
    "h-auto px-0 text-accent underline-offset-4 hover:underline",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[0.72rem] [&_svg]:size-3.5",
  md: "h-11 px-5 text-[0.76rem] [&_svg]:size-4",
  lg: "h-13 px-7 text-[0.82rem] [&_svg]:size-4",
  icon: "size-11 p-0 [&_svg]:size-5",
};

/**
 * Returns the merged class names for a button style.
 * Useful for elements that should look like buttons.
 */
export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleProps & {
  className?: string;
} = {}): string {
  return cn(
    baseClasses,
    sizeClasses[size],
    variantClasses[variant],
    fullWidth && "w-full",
    className
  );
}

/* =========================================
   BUTTON CONTENT
========================================= */

function IconSlot({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center"
    >
      {children}
    </span>
  );
}

function ButtonContent({
  children,
  leftIcon,
  rightIcon,
}: ButtonContentProps & { children?: ReactNode }) {
  return (
    <>
      {leftIcon ? <IconSlot>{leftIcon}</IconSlot> : null}
      {children}
      {rightIcon ? <IconSlot>{rightIcon}</IconSlot> : null}
    </>
  );
}

/* =========================================
   BUTTON
========================================= */

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  isLoading = false,
  loadingText,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = "button",
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      data-loading={isLoading || undefined}
      className={buttonVariants({
        variant,
        size,
        fullWidth,
        className,
      })}
      {...props}
    >
      {/* Both layers share one grid cell so the button
          keeps a stable size when loading starts. */}
      <span className="grid place-items-center">
        <span
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
            isLoading && "invisible"
          )}
        >
          <ButtonContent
            leftIcon={leftIcon}
            rightIcon={rightIcon}
          >
            {children}
          </ButtonContent>
        </span>

        <span
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
            !isLoading && "invisible"
          )}
        >
          <LoaderCircle
            aria-hidden="true"
            className="motion-safe:animate-spin"
          />
          {loadingText ? (
            <span>{loadingText}</span>
          ) : (
            <span className="sr-only">Loading</span>
          )}
        </span>
      </span>
    </button>
  );
}

/* =========================================
   BUTTON LINK
========================================= */

type LinkKind = "internal" | "external" | "contact" | "unsafe";

function getLinkKind(href: string): LinkKind {
  const value = href.trim();

  if (
    (value.startsWith("/") && !value.startsWith("//")) ||
    value.startsWith("#") ||
    value.startsWith("?")
  ) {
    return value.includes("\\") ? "unsafe" : "internal";
  }

  try {
    const url = new URL(value);

    if (
      url.protocol === "http:" ||
      url.protocol === "https:"
    ) {
      return url.username || url.password
        ? "unsafe"
        : "external";
    }

    if (
      url.protocol === "mailto:" ||
      url.protocol === "tel:"
    ) {
      return "contact";
    }
  } catch {
    return "unsafe";
  }

  return "unsafe";
}

function mergeRel(
  rel: string | undefined,
  required: string[]
): string {
  const values = new Set(
    (rel ?? "").split(/\s+/).filter(Boolean)
  );

  for (const value of required) {
    values.add(value);
  }

  return Array.from(values).join(" ");
}

/**
 * A link styled as a button.
 *
 * Internal paths use Next.js Link. External links
 * must use http or https. mailto and tel links are
 * supported. Any other destination (for example
 * javascript:) is rendered as non-interactive text.
 */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  children,
  target,
  rel,
  ref,
  ...props
}: ButtonLinkProps) {
  const classes = buttonVariants({
    variant,
    size,
    fullWidth,
    className,
  });

  const content = (
    <ButtonContent leftIcon={leftIcon} rightIcon={rightIcon}>
      {children}
    </ButtonContent>
  );

  const kind = getLinkKind(href);

  if (kind === "unsafe") {
    return (
      <span
        aria-disabled="true"
        className={classes}
        data-unsafe-href=""
      >
        {content}
      </span>
    );
  }

  if (kind === "internal") {
    return (
      <Link
        ref={ref}
        href={href.trim()}
        target={target}
        rel={rel}
        className={classes}
        {...props}
      >
        {content}
      </Link>
    );
  }

  const opensNewTab = target === "_blank";

  return (
    <a
      ref={ref}
      href={href.trim()}
      target={target}
      rel={
        opensNewTab
          ? mergeRel(rel, ["noopener", "noreferrer"])
          : rel
      }
      className={classes}
      {...props}
    >
      {content}
      {opensNewTab ? (
        <span className="sr-only">(opens in a new tab)</span>
      ) : null}
    </a>
  );
}
