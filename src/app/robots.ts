import type { MetadataRoute } from "next";

import {
  getAbsoluteUrl,
  hasProductionSiteUrl,
} from "@/config/site";

/* =========================================
   ROBOTS
   Indexing is allowed only when a real production
   URL is configured. Local and preview builds ask
   crawlers not to index anything.
========================================= */

export default function robots(): MetadataRoute.Robots {
  if (!hasProductionSiteUrl()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: getAbsoluteUrl("/sitemap.xml"),
    host: getAbsoluteUrl("/"),
  };
}
