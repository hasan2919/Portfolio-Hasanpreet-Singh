import Image from "next/image";

import { screenshotSizes } from "@/data/projects";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

/* =========================================
   PROJECT DEVICE MOCKUP
   CSS-only devices that frame the real product
   screenshots. Every screen uses the screenshot's
   own aspect ratio, so nothing is cropped.
   Sizes use the --u unit set by the showcase stage.
========================================= */

export type DeviceKind = "browser" | "browser-light" | "monitor" | "laptop";

/** Width of each device in stage units (--u). */
const DEVICE_WIDTH: Record<DeviceKind, number> = {
  browser: 60,
  "browser-light": 58,
  monitor: 50,
  laptop: 52,
};

function Screen({
  project,
  className,
  priority,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
}) {
  const src = project.thumbnail ?? project.images[0];
  const [w, h] = (src && screenshotSizes[src]) || [16, 10];

  return (
    <div
      className={cn("relative w-full overflow-hidden bg-[#0f1222]", className)}
      style={{ aspectRatio: `${w} / ${h}` }}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          preload={priority}
          sizes="(min-width: 1024px) 62vw, 92vw"
          className="object-cover object-top"
        />
      ) : (
        <span className="grid size-full place-items-center font-display text-lg font-bold text-white/80">
          {project.title}
        </span>
      )}
      {/* Glass sheen */}
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.09)_0%,transparent_32%,transparent_70%,rgb(255_255_255/0.04)_100%)]" />
    </div>
  );
}

function BrowserWindow({ project, light, priority }: { project: Project; light: boolean; priority?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[calc(var(--u)*0.9)] ring-1",
        light ? "bg-[#f3f1f8] ring-white/40" : "bg-[#121628] ring-white/12"
      )}
    >
      <div className="flex h-[calc(var(--u)*2.4)] items-center gap-[calc(var(--u)*0.5)] px-[calc(var(--u)*1.1)]">
        <span className="size-[calc(var(--u)*0.62)] rounded-full bg-[#ff5f57]" />
        <span className="size-[calc(var(--u)*0.62)] rounded-full bg-[#febc2e]" />
        <span className="size-[calc(var(--u)*0.62)] rounded-full bg-[#28c840]" />
        <span
          className={cn(
            "mx-auto truncate rounded-full px-[calc(var(--u)*1.4)] py-[calc(var(--u)*0.2)] text-[calc(var(--u)*0.85)] leading-none",
            light ? "bg-black/[0.06] text-black/55" : "bg-white/[0.07] text-white/55"
          )}
        >
          {project.title}
        </span>
        <span className="w-[calc(var(--u)*2.9)]" />
      </div>
      <Screen project={project} priority={priority} />
    </div>
  );
}

function Monitor({ project, priority }: { project: Project; priority?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-full rounded-[calc(var(--u)*0.8)] bg-[linear-gradient(160deg,#2a2f45,#0b0e1a)] p-[calc(var(--u)*0.55)] ring-1 ring-white/12">
        <Screen project={project} priority={priority} className="rounded-[calc(var(--u)*0.3)]" />
      </div>
      {/* Stand */}
      <span className="h-[calc(var(--u)*5.5)] w-[calc(var(--u)*6)] bg-[linear-gradient(90deg,#1a1e30,#3a4060_50%,#1a1e30)] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
      <span className="h-[calc(var(--u)*1.1)] w-[calc(var(--u)*17)] rounded-t-[calc(var(--u)*0.6)] rounded-b-[calc(var(--u)*0.3)] bg-[linear-gradient(180deg,#4a5174,#1c2034)]" />
    </div>
  );
}

function Laptop({ project, priority }: { project: Project; priority?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full rounded-t-[calc(var(--u)*1.4)] bg-[#0a0c16] px-[calc(var(--u)*0.9)] pt-[calc(var(--u)*1.2)] pb-[calc(var(--u)*0.9)] ring-1 ring-white/12">
        <span className="absolute top-[calc(var(--u)*0.42)] left-1/2 size-[calc(var(--u)*0.38)] -translate-x-1/2 rounded-full bg-white/20" />
        <Screen project={project} priority={priority} className="rounded-[calc(var(--u)*0.2)]" />
      </div>
      {/* Base */}
      <span className="relative h-[calc(var(--u)*1.5)] w-[112%] rounded-b-[calc(var(--u)*1.6)] bg-[linear-gradient(180deg,#9aa0bd_0%,#5c6282_35%,#24283c_100%)]">
        <span className="absolute top-0 left-1/2 h-[45%] w-[16%] -translate-x-1/2 rounded-b-[calc(var(--u)*0.8)] bg-black/35" />
      </span>
    </div>
  );
}

export function ProjectDeviceMockup({
  project,
  kind,
  priority = false,
  className,
}: {
  project: Project;
  kind: DeviceKind;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn("device-reflect relative", className)}
      style={{ width: `calc(var(--u) * ${DEVICE_WIDTH[kind]})` }}
    >
      {kind === "monitor" ? (
        <Monitor project={project} priority={priority} />
      ) : kind === "laptop" ? (
        <Laptop project={project} priority={priority} />
      ) : (
        <BrowserWindow project={project} light={kind === "browser-light"} priority={priority} />
      )}
    </div>
  );
}
