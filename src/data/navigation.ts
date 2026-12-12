import type { NavItem, EnquiryType } from "@/types";

/* =========================================
   PRIMARY NAVIGATION
========================================= */

export const navigation: NavItem[] = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "About",
    href: "/about",
  },
  {
    label: "Experience",
    href: "/experience",
  },
  {
    label: "Projects",
    href: "/projects",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

/* =========================================
   NAVIGATION CONFIGURATION
========================================= */

export const navigationConfig = {
  brandHref: "/",

  sticky: true,

  showThemeToggle: false,

  showResumeButton: true,

  resumeButton: {
    label: "Resume",
    href: "/resume",
    icon: "FileText",
  },

  mobileMenu: {
    title: "Navigation",
    closeOnNavigation: true,
    closeOnEscape: true,
    lockBodyScroll: true,
  },
};

/* =========================================
   MOBILE NAVIGATION
========================================= */

export const mobileNavigation: NavItem[] = [
  ...navigation,
  {
    label: "Resume",
    href: "/resume",
  },
];

/* =========================================
   FOOTER NAVIGATION
========================================= */

export interface FooterLinkGroup {
  title: string;
  links: NavItem[];
}

export const footerNavigation: FooterLinkGroup[] = [
  {
    title: "Explore",

    links: [
      {
        label: "Home",
        href: "/",
      },
      {
        label: "About Me",
        href: "/about",
      },
      {
        label: "Work Experience",
        href: "/experience",
      },
      {
        label: "Featured Projects",
        href: "/projects",
      },
    ],
  },

  {
    title: "Professional",

    links: [
      {
        label: "View Resume",
        href: "/resume",
      },
      {
        label: "Contact Me",
        href: "/contact",
      },
    ],
  },

  {
    title: "Let's Connect",

    links: [
      {
        label: "Job Opportunities",
        href: "/contact?type=job",
      },
      {
        label: "Collaborations",
        href: "/contact?type=collaboration",
      },
    ],
  },
];

/* =========================================
   GLOBAL CALL-TO-ACTION LINKS
========================================= */

export const navigationCTA = {
  hireMe: {
    label: "Hire Me",
    href: "/contact?type=job",
    icon: "BriefcaseBusiness",
  },


  viewProjects: {
    label: "View My Work",
    href: "/projects",
    icon: "ArrowUpRight",
  },

  viewResume: {
    label: "View Resume",
    href: "/resume",
    icon: "FileText",
  },

  contactMe: {
    label: "Contact Me",
    href: "/contact",
    icon: "Mail",
  },
};

/* =========================================
   CONTACT ENQUIRY QUERY PARAMETERS
========================================= */

export const enquiryTypeMap = {
  job: "Job Opportunity",
  collaboration: "Collaboration",
  other: "Other",
} as const satisfies Record<string, EnquiryType>;

export const getEnquiryTypeFromQuery = (
  value: string | null | undefined
): EnquiryType | undefined => {
  if (!value) {
    return undefined;
  }

  const normalizedValue = value.trim().toLowerCase();

  if (
    !Object.prototype.hasOwnProperty.call(
      enquiryTypeMap,
      normalizedValue
    )
  ) {
    return undefined;
  }

  return enquiryTypeMap[
    normalizedValue as keyof typeof enquiryTypeMap
  ];
};

/* =========================================
   NAVIGATION UTILITIES
========================================= */

export const normalizePath = (
  pathname: string
): string => {
  const path = pathname.split(/[?#]/)[0];

  if (!path || path === "/") {
    return "/";
  }

  return path.replace(/\/+$/, "") || "/";
};

export const isNavigationActive = (
  pathname: string,
  href: string
): boolean => {
  const currentPath = normalizePath(pathname);
  const targetPath = normalizePath(href);

  if (targetPath === "/") {
    return currentPath === "/";
  }

  return (
    currentPath === targetPath ||
    currentPath.startsWith(`${targetPath}/`)
  );
};
