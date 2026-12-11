import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/* =========================================
   SECTION HEADING TYPES
========================================= */

export interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  align?: "left" | "center";
  /** Defaults to 2. Use 1 only for the page's main heading. */
  headingLevel?: 1 | 2 | 3;
  /** Part of the title shown with the gradient accent. */
  highlight?: string;
  /** Section number shown before the eyebrow, e.g. 1 → (01). */
  index?: number;
  /** Applied to the heading for aria-labelledby. */
  id?: string;
  className?: string;
}

/* =========================================
   TITLE HIGHLIGHTING
========================================= */

function renderTitle(
  title: string,
  highlight?: string
): ReactNode {
  const accent = highlight?.trim();

  if (!accent) {
    return title;
  }

  const index = title.indexOf(accent);

  if (index === -1) {
    return title;
  }

  return (
    <>
      {title.slice(0, index)}
      <span className="gradient-text heading-strong">{accent}</span>
      {title.slice(index + accent.length)}
    </>
  );
}

/* =========================================
   SECTION HEADING
========================================= */

export function SectionHeading({
  title,
  eyebrow,
  description,
  align = "left",
  headingLevel = 2,
  highlight,
  index,
  id,
  className,
}: SectionHeadingProps) {
  const Heading = `h${headingLevel}` as const;

  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex max-w-4xl flex-col gap-4 md:gap-5",
        isCentered
          ? "mx-auto items-center text-center"
          : "items-start text-left",
        className
      )}
    >
      {eyebrow ? (
        <p className="eyebrow">
          {index !== undefined ? (
            <span className="font-mono tracking-normal text-muted">
              ({String(index).padStart(2, "0")})
            </span>
          ) : null}
          {eyebrow}
        </p>
      ) : null}

      <Heading id={id} className="section-heading">
        {renderTitle(title, highlight)}
      </Heading>

      {description ? (
        <div
          className={cn(
            "section-description",
            isCentered && "mx-auto"
          )}
        >
          {description}
        </div>
      ) : null}
    </div>
  );
}
