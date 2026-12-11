import type { Certification } from "@/types";

/* =========================================
   PROFESSIONAL CERTIFICATIONS
========================================= */

// Only add real certifications confirmed by the user.
//
// Certificate titles, issuers, issue dates,
// credential IDs and verification URLs must be
// accurate.
//
// Certificate images should be stored inside:
//
// public/images/certificates/
//
// Do not add placeholder or fictional credentials.

export const certifications: Certification[] = [];

/* =========================================
   CERTIFICATION SECTION CONFIGURATION
========================================= */

export const certificationSection = {
  eyebrow: "PROFESSIONAL DEVELOPMENT",

  heading: "Certifications & Training",

  description:
    "Professional certifications and technical training that support my continuous learning and software engineering journey.",

  hideWhenEmpty: true,
};

/* =========================================
   CONTINUOUS LEARNING
========================================= */

// These are professional learning interests.
// They are not completed courses, certifications
// or verified academic qualifications.

export const continuousLearning = [
  {
    id: "advanced-javascript",

    title: "Advanced JavaScript & TypeScript",

    description:
      "Exploring modern JavaScript concepts, type-safe application development and maintainable coding practices.",

    icon: "Code2",
  },

  {
    id: "system-design",

    title: "System Design & Architecture",

    description:
      "Learning scalable application architecture, distributed systems and software design principles.",

    icon: "Network",
  },

  {
    id: "cloud-devops",

    title: "Cloud Computing & DevOps",

    description:
      "Exploring cloud infrastructure, containerization, automated deployment and production engineering workflows.",

    icon: "Cloud",
  },

  {
    id: "artificial-intelligence",

    title: "Artificial Intelligence & Data Science",

    description:
      "Exploring artificial intelligence, data analysis and practical AI integration in software applications.",

    icon: "Brain",
  },

  {
    id: "application-security",

    title: "Application Security",

    description:
      "Learning secure authentication, authorization, API security and secure development practices.",

    icon: "ShieldCheck",
  },

  {
    id: "software-performance",

    title: "Software Performance Engineering",

    description:
      "Exploring efficient algorithms, database optimization, caching and application performance improvements.",

    icon: "Zap",
  },
];

/* =========================================
   CERTIFICATION UTILITIES
========================================= */

export const totalCertifications =
  certifications.length;

export const hasCertifications =
  totalCertifications > 0;
