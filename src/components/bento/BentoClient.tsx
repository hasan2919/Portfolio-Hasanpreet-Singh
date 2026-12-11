"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Check, Copy } from "lucide-react";

import { cn } from "@/lib/utils";

/* =========================================
   LOCAL TIME
   Live clock for India Standard Time. Renders a
   neutral placeholder on the server to avoid a
   hydration mismatch, then ticks every second.
========================================= */

const subscribeToNothing = () => () => {};

function formatIst(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function LocalTime({ className }: { className?: string }) {
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  return (
    <time
      className={cn("font-mono tabular-nums", className)}
      dateTime={hydrated && now ? now.toISOString() : undefined}
      suppressHydrationWarning
    >
      {hydrated && now ? formatIst(now) : "--:--:--"}
    </time>
  );
}

/* =========================================
   COPY EMAIL
   Copies the address and confirms politely.
   Falls back to a mailto link when the Clipboard
   API is unavailable.
========================================= */

export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const id = window.setTimeout(() => setCopied(false), 2000);

    return () => window.clearTimeout(id);
  }, [copied]);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Copy email address ${email}`}
      className={cn(
        "group inline-flex w-full items-center justify-between gap-3 rounded-full border border-border bg-surface-elevated py-2 pr-2 pl-5 text-left font-mono text-sm text-foreground transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      <span className="truncate">{email}</span>
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        {copied ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
      </span>
    </button>
    <span aria-live="polite" className="sr-only">
      {copied ? "Email address copied to clipboard" : ""}
    </span>
    </>
  );
}
