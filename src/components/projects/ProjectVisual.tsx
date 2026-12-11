import Image from "next/image";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { screenshotSizes } from "@/data/projects";
import type { Project } from "@/types";

/* =========================================
   PROJECT VISUAL FALLBACK
   Designed artwork used when no screenshot is
   available. Purely decorative.
========================================= */

interface VisualTheme {
  icon: string;
  label: string;
  gradient: string;
  layout: "browser" | "phone" | "dashboard" | "store";
}

const visualThemes: Record<string, VisualTheme> = {
  "pte-platform": {
    icon: "Globe",
    label: "PTE · Web",
    gradient: "from-[#3b3470] via-[#16151f] to-[#0b0c0f]",
    layout: "browser",
  },
  "ielts-platform": {
    icon: "Globe",
    label: "IELTS · Web",
    gradient: "from-[#0b0c0f] via-[#1c1f26] to-[#4b4396]",
    layout: "browser",
  },
  "fuelex-crm": {
    icon: "LayoutDashboard",
    label: "CRM · Offline-first",
    gradient: "from-[#2f3a12] via-[#0f110b] to-[#1c1f26]",
    layout: "dashboard",
  },
  "fashion-ecommerce": {
    icon: "ShoppingCart",
    label: "E-Commerce",
    gradient: "from-[#5b47d6] via-[#221d47] to-[#0b0c0f]",
    layout: "store",
  },
};

const defaultTheme: VisualTheme = {
  icon: "Code2",
  label: "Software project",
  gradient: "from-[#2a2c33] to-[#0b0c0f]",
  layout: "browser",
};

function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-1.5 rounded-full bg-white/25", className)} />;
}

function MockLayout({ layout }: { layout: VisualTheme["layout"] }) {
  if (layout === "phone") {
    return (
      <div className="flex items-end gap-3">
        {[0, 1].map((phone) => (
          <div
            key={phone}
            className={cn(
              "flex w-20 flex-col gap-2 rounded-[18px] border border-white/25 bg-white/10 p-2.5 backdrop-blur-sm sm:w-24",
              phone === 0 ? "h-36 sm:h-40" : "h-32 opacity-80 sm:h-36"
            )}
          >
            <span className="mx-auto mb-1 h-1 w-6 rounded-full bg-white/40" />
            <span className="h-8 rounded-lg bg-white/20" />
            <Bar className="w-4/5" />
            <Bar className="w-3/5" />
            <span className="mt-auto h-5 rounded-md bg-white/30" />
          </div>
        ))}
      </div>
    );
  }

  if (layout === "dashboard") {
    return (
      <div className="w-[78%] max-w-xs rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((tile) => (
            <div key={tile} className="rounded-md bg-white/15 p-2">
              <Bar className="w-3/5" />
              <span className="mt-2 block h-2.5 w-4/5 rounded-full bg-white/40" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex h-14 items-end gap-1.5">
          {[40, 65, 50, 80, 60, 90, 70].map((height, index) => (
            <span
              key={index}
              className="flex-1 rounded-t-sm bg-white/35"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (layout === "store") {
    return (
      <div className="grid w-[78%] max-w-xs grid-cols-3 gap-2.5">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-lg border border-white/20 bg-white/10 p-2 backdrop-blur-sm"
          >
            <span className="block aspect-[3/4] rounded-md bg-white/20" />
            <Bar className="mt-2 w-4/5" />
            <Bar className="mt-1.5 w-1/2 bg-white/40" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[80%] max-w-xs overflow-hidden rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm">
      <div className="flex gap-1.5 border-b border-white/15 px-3 py-2">
        <span className="size-1.5 rounded-full bg-white/50" />
        <span className="size-1.5 rounded-full bg-white/50" />
        <span className="size-1.5 rounded-full bg-white/50" />
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-3 p-3">
        <div className="flex flex-col gap-2">
          <Bar />
          <Bar className="w-3/4" />
          <Bar className="w-4/5" />
          <Bar className="w-2/3" />
        </div>
        <div className="flex flex-col gap-2">
          <span className="h-10 rounded-md bg-white/20" />
          <Bar className="w-11/12" />
          <Bar className="w-3/4" />
        </div>
      </div>
    </div>
  );
}

export function ProjectVisual({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const theme = visualThemes[project.id] ?? defaultTheme;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br text-white",
        theme.gradient,
        className
      )}
    >
      <div className="absolute inset-0 -z-10 opacity-30 [background-image:linear-gradient(to_right,rgb(255_255_255/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="absolute -top-10 -right-10 -z-10 size-40 rounded-full bg-white/10 blur-2xl" />

      <MockLayout layout={theme.layout} />

      <span className="absolute top-4 left-4 inline-flex size-9 items-center justify-center rounded-lg border border-white/25 bg-white/15 backdrop-blur-sm">
        <Icon name={theme.icon} className="size-4.5" />
      </span>
      <span className="absolute right-4 bottom-4 rounded-full border border-white/25 bg-black/20 px-2.5 py-1 font-mono text-[0.68rem] tracking-wide">
        {theme.label}
      </span>
    </div>
  );
}

/* =========================================
   SCREENSHOT FRAME
   A real screenshot in a browser window, centred on
   the project's colour backdrop. The window keeps
   the image's exact proportions and fits inside the
   cover (container query units), so the screenshot
   is never cropped, whatever the cover's shape.
========================================= */

export function ScreenshotFrame({
  project,
  src,
  alt,
  className,
  priority = false,
  fit = 0.88,
  onError,
}: {
  project: Project;
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Share of the cover width the window may use. */
  fit?: number;
  /** Called if the image fails to load. */
  onError?: () => void;
}) {
  const theme = visualThemes[project.id] ?? defaultTheme;
  const [width, height] = screenshotSizes[src] ?? [1600, 900];
  const ratio = width / height;
  // Bar height in container-width units, so it scales with the cover.
  const bar = 3;
  const maxWidth = `${fit * 100}cqw`;
  const byHeight = `calc((84cqh - ${bar}cqw) * ${ratio.toFixed(4)})`;

  return (
    <div
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br",
        theme.gradient,
        className
      )}
      style={{ containerType: "size" }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-25 [background-image:linear-gradient(to_right,rgb(255_255_255/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-[15%] bottom-[8%] -z-10 h-[30%] rounded-full bg-black/40 blur-2xl"
      />

      <figure
        className="overflow-hidden rounded-[1.2cqw] border border-white/20 bg-[#16171c] shadow-[0_2cqw_5cqw_-1.5cqw_rgb(0_0_0/0.65)] ring-1 ring-black/10"
        style={{ width: `min(${maxWidth}, ${byHeight})` }}
      >
        <div
          aria-hidden="true"
          className="flex items-center gap-[0.8cqw] border-b border-white/10 bg-[#1f2027] px-[1.6cqw]"
          style={{ height: `${bar}cqw` }}
        >
          <span className="size-[0.9cqw] rounded-full bg-[#ff5f57]" />
          <span className="size-[0.9cqw] rounded-full bg-[#febc2e]" />
          <span className="size-[0.9cqw] rounded-full bg-[#28c840]" />
          <span className="mx-auto max-w-[60%] truncate rounded-full bg-white/8 px-[1.4cqw] text-[1.25cqw] leading-[1.9cqw] text-white/60">
            {project.title}
          </span>
          <span className="w-[3.4cqw]" />
        </div>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          preload={priority}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="block h-auto w-full"
          onError={onError}
        />
      </figure>
    </div>
  );
}
