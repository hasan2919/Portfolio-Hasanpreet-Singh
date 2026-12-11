import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/* =========================================
   TAILWIND CSS CLASS UTILITIES
========================================= */

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/* =========================================
   DATE UTILITIES
========================================= */

function parseDate(
  value: string | Date
): Date | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? undefined
      : new Date(value.getTime());
  }

  const normalized = value.trim();

  if (!normalized) {
    return undefined;
  }

  // Accept ISO years, year-month values,
  // ISO calendar dates and ISO timestamps.

  const match = normalized.match(
    /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/
  );

  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2] ?? "01");
    const day = Number(match[3] ?? "01");

    const date = new Date(0);

    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(0, 0, 0, 0);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return undefined;
    }

    return date;
  }

  // Require an explicit timezone for timestamps.

  if (
    !/^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/i
      .test(normalized)
  ) {
    return undefined;
  }

  if (!parseDate(normalized.slice(0, 10))) {
    return undefined;
  }

  const date = new Date(normalized);

  return Number.isNaN(date.getTime())
    ? undefined
    : date;
}

export function formatDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    year: "numeric",
  },
  locale = "en-IN"
): string {
  const date = parseDate(value);

  if (!date) {
    return "";
  }

  // Preserve year-only precision instead of
  // inventing a displayed month.

  if (
    typeof value === "string" &&
    /^\d{4}$/.test(value.trim())
  ) {
    return value.trim();
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      ...options,
    }).format(date);
  } catch {
    return "";
  }
}

export function formatDateRange(
  startDate?: string,
  endDate?: string,
  current = false
): string {
  const start = startDate
    ? formatDate(startDate)
    : "";

  const end = current
    ? "Present"
    : endDate
      ? formatDate(endDate)
      : "";

  if (start && end) {
    return `${start} – ${end}`;
  }

  return start || end;
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}



/* =========================================
   URL AND EMAIL UTILITIES
========================================= */

export function isExternalUrl(
  url: string,
  baseUrl?: string
): boolean {
  try {
    const value = url.trim();

    if (!value) {
      return false;
    }

    const parsed = baseUrl
      ? new URL(value, baseUrl)
      : new URL(value);

    if (
      parsed.protocol !== "http:" &&
      parsed.protocol !== "https:"
    ) {
      return false;
    }

    if (baseUrl) {
      return (
        parsed.origin !== new URL(baseUrl).origin
      );
    }

    return true;
  } catch {
    return false;
  }
}
