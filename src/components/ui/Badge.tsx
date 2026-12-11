import type {
  ComponentPropsWithRef,
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================
   BADGE TYPES
========================================= */

export type BadgeVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "outline"
  /** Takes its colour from a parent .tone-cycle. */
  | "tone";

export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps
  extends ComponentPropsWithRef<"span"> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Decorative icon shown before the label. */
  icon?: ReactNode;
  /** Decorative status dot. The label text must describe the status. */
  dot?: boolean;
}

/* =========================================
   BADGE STYLES
========================================= */

// Status colors are never the only signal:
// every badge renders a visible text label.
const badgeVariantClasses: Record<BadgeVariant, string> = {
  default:
    "border-border bg-surface-elevated text-foreground",
  // The hover shades keep text above 4.5:1 on the
  // tinted backgrounds in both themes.
  primary:
    "border-primary/25 bg-primary/10 text-primary-hover",
  secondary:
    "border-secondary/25 bg-secondary/10 text-secondary-hover",
  success:
    "border-success/25 bg-success-soft text-success-text",
  warning:
    "border-warning/25 bg-warning-soft text-warning-text",
  danger:
    "border-danger/25 bg-danger-soft text-danger-text",
  outline:
    "border-input-border bg-transparent text-foreground",
  tone: "tone-chip",
};

const badgeSizeClasses: Record<BadgeSize, string> = {
  sm: "h-6 gap-1 px-2 text-xs [&_svg]:size-3",
  md: "h-7 gap-1.5 px-2.5 text-xs [&_svg]:size-3.5",
  lg: "h-8 gap-1.5 px-3 text-sm [&_svg]:size-4",
};

/* =========================================
   BADGE
========================================= */

export function Badge({
  variant = "default",
  size = "md",
  icon,
  dot = false,
  className,
  children,
  ref,
  ...props
}: BadgeProps) {
  return (
    <span
      ref={ref}
      data-variant={variant}
      className={cn(
        "inline-flex max-w-full items-center rounded-full border leading-none font-medium whitespace-nowrap",
        badgeSizeClasses[size],
        badgeVariantClasses[variant],
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-current"
        />
      ) : null}

      {icon ? (
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center"
        >
          {icon}
        </span>
      ) : null}

      <span className="truncate">{children}</span>
    </span>
  );
}
