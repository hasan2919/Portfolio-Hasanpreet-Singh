import type { Metadata } from "next";

import {
  getAbsoluteUrl,
  hasProductionSiteUrl,
  metadataConfig,
  siteConfig,
} from "@/config/site";

/* =========================================
   PAGE METADATA
   Canonical URLs are only published when a real
   production URL is configured, so localhost is
   never advertised as the canonical address.
========================================= */

interface PageMetadataOptions {
  title?: string;
  description: string;
  path: string;
  openGraphType?: "website" | "article";
}

export function createPageMetadata({
  title,
  description,
  path,
  openGraphType = "website",
}: PageMetadataOptions): Metadata {
  const isProduction = hasProductionSiteUrl();

  const fullTitle = title
    ? `${title} | ${siteConfig.name}`
    : metadataConfig.defaultTitle;

  return {
    title: title ?? { absolute: metadataConfig.defaultTitle },
    description,
    alternates: isProduction
      ? { canonical: getAbsoluteUrl(path) }
      : undefined,
    openGraph: {
      type: openGraphType,
      title: fullTitle,
      description,
      siteName: metadataConfig.applicationName,
      locale: metadataConfig.locale,
      url: isProduction ? getAbsoluteUrl(path) : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

/* =========================================
   CONFIRMED VALUE HELPERS
   Data files keep unconfirmed values as empty
   strings or "To be confirmed". These must never
   be displayed.
========================================= */

export function isConfirmedValue(
  value: string | undefined | null
): value is string {
  if (!value?.trim()) {
    return false;
  }

  return !/to be confirmed|tbc|tbd/i.test(value);
}
