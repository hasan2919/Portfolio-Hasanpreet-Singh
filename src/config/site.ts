import type {
  SiteConfig,
  SEOConfig,
  ThemeMode,
} from "@/types";

import {
  personalInfo,
  socialLinks,
} from "@/data/personal";

import { navigation } from "@/data/navigation";

/* =========================================
   WEBSITE URL CONFIGURATION
========================================= */

export const normalizeSiteUrl = (
  value: string | undefined
): string => {
  const fallback = "http://localhost:3000";

  if (!value?.trim()) {
    return fallback;
  }

  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      return fallback;
    }

    if (url.username || url.password) {
      return fallback;
    }

    return url.origin;
  } catch {
    return fallback;
  }
};

const siteUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL
);

/* =========================================
   WEBSITE CONFIGURATION
========================================= */

export const siteConfig: SiteConfig = {
  name: personalInfo.name,

  description:
    "Portfolio of a Full-Stack Software Development Engineer: production web and mobile applications, REST APIs and cloud deployments.",

  url: siteUrl,

  author: personalInfo.name,

  email: personalInfo.email,

  socialLinks,

  navigation,
};

/* =========================================
   BRAND CONFIGURATION
========================================= */

export const brandConfig = {
  name: personalInfo.name,


  title: personalInfo.title,

  tagline: personalInfo.tagline,

  initials: "HS",

  copyrightName: personalInfo.name,
};

/* =========================================
   SEARCH ENGINE OPTIMIZATION
========================================= */

export const seoConfig: SEOConfig = {
  // Targets "Software Engineer", "Software Development
  // Engineer" and "Full-Stack Developer" searches.
  title:
    `${personalInfo.name} | Software Engineer & Full-Stack Developer`,

  description:
    "Software Development Engineer and Full-Stack Developer with nearly 2 years of production experience in React, Next.js, Node.js, Express, MongoDB, React Native and AWS. Based in Ludhiana, India; available to join immediately.",

  keywords: [
    personalInfo.name,
    "Software Development Engineer",
    "Software Engineer",
    "SDE",
    "Full Stack Developer",
    "Full-Stack Developer",
    "Full Stack Software Engineer",
    "MERN Stack Developer",
    "React Developer",
    "Next.js Developer",
    "Node.js Developer",
    "React Native Developer",
    "Frontend Developer",
    "Backend Developer",
    "JavaScript Developer",
    "TypeScript Developer",
    "Mobile App Developer",
    "REST API Developer",
    "Software Developer Ludhiana",
    "Software Developer Punjab",
    "Software Developer India",
    "Software Engineer Portfolio",
    "Immediate Joiner Software Engineer",
  ],

  siteUrl,
};

/* =========================================
   METADATA CONFIGURATION
========================================= */

export const metadataConfig = {
  titleTemplate: `%s | ${personalInfo.name}`,

  defaultTitle: seoConfig.title,

  description: seoConfig.description,

  applicationName: `${personalInfo.name} Portfolio`,

  locale: "en_IN",

  language: "en",

  openGraphType: "website" as const,

  twitterCard: "summary" as const,

  creator: personalInfo.name,

  publisher: personalInfo.name,
};

/* =========================================
   THEME CONFIGURATION
========================================= */

export const themeConfig = {
  // Light by default; visitors can switch to dark
  // or follow their system setting.
  defaultTheme: "light" as ThemeMode,

  enableSystem: true,

  enableThemeSwitching: true,

  storageKey: "hs-portfolio-theme",

  disableTransitionOnChange: true,

  supportedThemes: [
    "light",
    "dark",
    "system",
  ] as ThemeMode[],
};

/* =========================================
   CONTACT CONFIGURATION
========================================= */

export const contactConfig = {
  email: personalInfo.email,

  location: personalInfo.location,

  availability: personalInfo.availability,

  openToWork: personalInfo.openToWork,

  acceptJobEnquiries: true,

  acceptCollaborations: true,

  enquiryTypes: [
    "Job Opportunity",
    "Collaboration",
    "Other",
  ] as const,

  form: {
    minNameLength: 2,
    maxNameLength: 100,
    maxEmailLength: 254,
    minSubjectLength: 3,
    maxSubjectLength: 150,
    minMessageLength: 10,
    maxMessageLength: 3000,
    maxPhoneLength: 30,
  },
};

/* =========================================
   RESUME CONFIGURATION
========================================= */

export const resumeConfig = {
  pageUrl: "/resume",

  fileUrl: personalInfo.resumeUrl,

  fileName: "Hasanpreet-Singh-Resume.pdf",

  viewLabel: "View Resume",

  downloadLabel: "Download Resume",

  // The download button is shown automatically when
  // public/resume/resume.pdf exists (see lib/resume.ts).
};

/* =========================================
   WEBSITE FEATURE FLAGS
========================================= */

export const featureConfig = {
  enableThemeToggle: true,

  enableAnimations: true,

  enableProjectFilters: true,

  enableProjectDetailPages: true,

  // Certification visibility must also depend
  // on hasCertifications from certifications.ts.
  enableCertifications: true,
};

/* =========================================
   WEBSITE LAYOUT CONFIGURATION
========================================= */

export const layoutConfig = {
  breakpoints: {
    mobile: 640,
    tablet: 768,
    laptop: 1024,
    desktop: 1280,
    wide: 1536,
  },

  featuredProjectLimit: 4,

  relatedProjectLimit: 3,
};

/* =========================================
   ANIMATION CONFIGURATION
========================================= */

export const animationConfig = {
  enabled: featureConfig.enableAnimations,

  respectReducedMotion: true,

  duration: {
    fast: 0.2,
    normal: 0.4,
    slow: 0.6,
  },

  staggerDelay: 0.08,

  viewport: {
    once: true,
    amount: 0.2,
  },
};

/* =========================================
   WEBSITE URL UTILITIES
========================================= */

export const getAbsoluteUrl = (
  pathname = "/"
): string => {
  const path = pathname.trim();

  // Only allow internal website paths.
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\")
  ) {
    throw new Error(
      "Expected an internal website pathname."
    );
  }

  const url = new URL(path, siteConfig.url);

  if (url.origin !== siteConfig.url) {
    throw new Error(
      "External website URLs are not allowed."
    );
  }

  return url.toString();
};

export const hasProductionSiteUrl = (): boolean => {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL;

  if (!configuredUrl?.trim()) {
    return false;
  }

  try {
    const url = new URL(configuredUrl.trim());

    const hostname = url.hostname.toLowerCase();

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      hostname !== "localhost" &&
      !hostname.endsWith(".localhost") &&
      hostname !== "127.0.0.1" &&
      hostname !== "0.0.0.0" &&
      hostname !== "[::1]" &&
      hostname !== "example.com" &&
      !hostname.endsWith(".example.com") &&
      !hostname.endsWith(".test") &&
      !hostname.endsWith(".invalid") &&
      !hostname.endsWith(".local")
    );
  } catch {
    return false;
  }
};
