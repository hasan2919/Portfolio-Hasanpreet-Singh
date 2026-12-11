import type { MetadataRoute } from "next";

import {
  featureConfig,
  getAbsoluteUrl,
  hasProductionSiteUrl,
} from "@/config/site";
import { projects } from "@/data/projects";

/* =========================================
   SITEMAP
   Only generated when a real production URL is
   configured (NEXT_PUBLIC_SITE_URL). Without one,
   an empty sitemap is served so localhost URLs are
   never published.
========================================= */

const staticRoutes: Array<{
  path: string;
  priority: number;
  changeFrequency: "monthly" | "yearly";
}> = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/experience", priority: 0.8, changeFrequency: "monthly" },
  { path: "/projects", priority: 0.9, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/resume", priority: 0.8, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!hasProductionSiteUrl()) {
    return [];
  }

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: getAbsoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const projectPages: MetadataRoute.Sitemap =
    featureConfig.enableProjectDetailPages
      ? projects.map((project) => ({
          url: getAbsoluteUrl(`/projects/${project.slug}`),
          changeFrequency: "monthly",
          priority: 0.7,
        }))
      : [];

  return [...pages, ...projectPages];
}
