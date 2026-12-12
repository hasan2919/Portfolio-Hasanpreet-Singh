"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

/* =========================================
   SCREENSHOT GALLERY
   Every screenshot of a project: the hero in a
   browser frame, then a grid of all the others.
   Any image opens a full-size viewer (native
   <dialog>) with previous / next, arrow keys,
   Esc and a counter. The page stays fully
   readable without JavaScript: images are plain
   <img> inside buttons.
========================================= */

export type GalleryImage = {
  src: string;
  alt: string;
  /** Intrinsic width and height, for the aspect ratio. */
  size: [number, number];
  /** Portrait phone screen: shown in the scrollable phone strip. */
  phone?: boolean;
  /** Short label under the thumbnail. */
  caption?: string;
};

export function ScreenshotGallery({
  title,
  images,
  frame = true,
  preload,
  heroSizes,
  thumbSizes,
  columns,
}: {
  title: string;
  images: GalleryImage[];
  frame?: boolean;
  preload: boolean;
  heroSizes: string;
  thumbSizes: string;
  columns: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;

  const show = useCallback((index: number) => {
    setOpen(index);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const step = useCallback(
    (delta: number) =>
      setOpen((current) =>
        current === null ? current : (current + delta + count) % count,
      ),
    [count],
  );

  // Lock page scroll while the viewer is open (the dialog itself is modal).
  useEffect(() => {
    if (open === null) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const close = () => dialogRef.current?.close();

  const hero = images[0];
  if (!hero) return null;
  // Keep each image's position in the full list, so the viewer pages through all of them.
  const all = images.map((image, index) => ({ image, index }));
  // Only phone screens (no landscape hero): show them all as one row of phones.
  const phoneOnly = Boolean(hero.phone);
  const indexed = all.slice(1);
  const wide = indexed.filter(({ image }) => !image.phone);
  const phones = indexed.filter(({ image }) => image.phone);
  const current = open === null ? null : images[open];
  const label = (image: GalleryImage, index: number) =>
    `Open screenshot ${index + 1} of ${count} full size: ${image.alt}`;

  const phoneButton = (image: GalleryImage, index: number, sizes: string) => (
    <button
      type="button"
      onClick={() => show(index)}
      className="group block w-full cursor-zoom-in rounded-[1.35rem] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      aria-label={label(image, index)}
    >
      <span className="block rounded-[1.35rem] bg-[#0f1726] p-[4px] shadow-card ring-1 ring-black/5 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <span className="block overflow-hidden rounded-[1.1rem]">
          <Shot image={image} sizes={sizes} />
        </span>
      </span>
      {image.caption ? (
        <span className="mt-2.5 block truncate text-center text-xs font-medium text-muted group-hover:text-foreground">
          {image.caption}
        </span>
      ) : null}
    </button>
  );

  const heroButton = (
    <button
      type="button"
      onClick={() => show(0)}
      className={cn(
        "group relative block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-ring",
        frame
          ? "focus-visible:-outline-offset-2"
          : "focus-visible:outline-offset-2",
      )}
      aria-label={label(hero, 0)}
    >
      <Shot image={hero} sizes={heroSizes} preload={preload} />
      <ZoomBadge label={`${count} screenshots`} />
    </button>
  );

  return (
    <figure className="showcase-stage relative min-w-0">
      {phoneOnly ? (
        <div className="rounded-panel border border-border bg-[radial-gradient(80%_70%_at_50%_100%,var(--accent-soft),transparent_70%),linear-gradient(180deg,var(--surface)_0%,var(--surface-elevated)_100%)] p-5 shadow-card sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
              App screens <span className="text-accent-text">· {count}</span>
            </p>
            <p aria-hidden="true" className="text-xs text-muted">
              Click to enlarge
            </p>
          </div>
          <ul
            className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-5"
            aria-label={`${title} app screens`}
          >
            {all.map(({ image, index }) => (
              <li key={image.src}>
                {phoneButton(image, index, "(min-width: 1024px) 160px, 45vw")}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {frame ? (
            <BrowserFrame title={title}>{heroButton}</BrowserFrame>
          ) : (
            <div className="showcase-frame overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated">
              {heroButton}
            </div>
          )}

          {wide.length > 0 ? (
            <ul
              className={cn("mt-4 grid gap-2.5 sm:gap-3", columns)}
              aria-label={`More ${title} screenshots`}
            >
              {wide.map(({ image, index }) => (
                <li key={image.src}>
                  <button
                    type="button"
                    onClick={() => show(index)}
                    className={THUMB}
                    aria-label={label(image, index)}
                  >
                    <Shot image={image} sizes={thumbSizes} crop />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {phones.length > 0 ? (
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-[linear-gradient(180deg,var(--surface)_0%,var(--surface-elevated)_100%)] shadow-card">
              <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
                <p className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                  App screens{" "}
                  <span className="text-accent-text">· {phones.length}</span>
                </p>
                <p aria-hidden="true" className="text-xs text-muted">
                  Scroll · click to enlarge
                </p>
              </div>
              <ul
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pt-5 pb-4 [mask-image:linear-gradient(to_right,#000_88%,transparent)] [scrollbar-width:thin] sm:gap-5 sm:scroll-px-5 sm:px-5"
                aria-label={`${title} app screens`}
                data-lenis-prevent
              >
                {phones.map(({ image, index }) => (
                  <li
                    key={image.src}
                    className="w-[108px] shrink-0 snap-start sm:w-[124px]"
                  >
                    {phoneButton(image, index, "124px")}
                  </li>
                ))}
                <li aria-hidden="true" className="w-6 shrink-0" />
              </ul>
            </div>
          ) : null}
        </>
      )}

      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-label={`${title} screenshots`}
        onClose={() => setOpen(null)}
        onClick={(event) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#060b14]/92 backdrop:backdrop-blur-sm"
      >
        {current ? (
          <div className="pointer-events-none flex h-full flex-col">
            <div className="pointer-events-auto flex items-center justify-between gap-4 px-4 pt-4 sm:px-6">
              <p className="min-w-0 truncate text-sm text-white/80">
                <span
                  className="mr-3 font-mono text-xs tracking-[0.14em] text-[#6fdccb] uppercase"
                  aria-live="polite"
                >
                  {open! + 1} / {count}
                </span>
                {current.alt}
              </p>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="grid size-11 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6fdccb]"
                aria-label="Close screenshot viewer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 px-3 py-4 sm:px-20">
              <div className="pointer-events-auto relative mx-auto h-full w-full">
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  quality={85}
                  className="object-contain"
                />
              </div>
            </div>

            {count > 1 ? (
              <div className="pointer-events-auto flex items-center justify-center gap-3 pb-5 sm:pointer-events-none sm:absolute sm:inset-x-4 sm:top-1/2 sm:-translate-y-1/2 sm:justify-between sm:pb-0">
                <NavButton
                  label="Previous screenshot"
                  icon={ChevronLeft}
                  onClick={() => step(-1)}
                />
                <NavButton
                  label="Next screenshot"
                  icon={ChevronRight}
                  onClick={() => step(1)}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </figure>
  );
}

const THUMB =
  "group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-surface shadow-card transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0";

function NavButton({
  label,
  icon: IconGlyph,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="pointer-events-auto grid size-12 place-items-center rounded-full border border-white/20 bg-[#0b1220]/80 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6fdccb]"
    >
      <IconGlyph className="size-5" aria-hidden="true" />
    </button>
  );
}

function ZoomBadge({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#0b1220]/80 px-3 py-1.5 text-xs font-medium text-white opacity-90 backdrop-blur-sm transition-opacity group-hover:opacity-100"
    >
      <Maximize2 className="size-3.5" />
      {label}
    </span>
  );
}

function Shot({
  image,
  sizes,
  preload = false,
  crop = false,
}: {
  image: GalleryImage;
  sizes: string;
  preload?: boolean;
  crop?: boolean;
}) {
  const [w, h] = image.size;
  return (
    <div
      className="relative w-full bg-surface-elevated"
      style={{ aspectRatio: crop ? "16 / 10" : `${w} / ${h}` }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        quality={80}
        className="object-cover object-top"
      />
    </div>
  );
}

function BrowserFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="showcase-frame overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated">
      <div
        className="flex h-9 items-center gap-1.5 border-b border-border bg-surface-elevated px-4"
        aria-hidden="true"
      >
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-background px-4 py-0.5 text-[0.7rem] text-muted">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}
