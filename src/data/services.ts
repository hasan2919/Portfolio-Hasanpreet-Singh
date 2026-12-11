import type { Service } from "@/types";

/* =========================================
   WHAT I BRING TO A TEAM
   Capabilities, each backed by work already
   shipped (see experience.ts and projects.ts).
========================================= */

export const services: Service[] = [
  {
    id: "full-stack-development",

    title: "Full-Stack Web Development",

    description:
      "I owned the IELTS and PTE platforms at Cybrik Solutions end to end: React and Next.js frontends, Node.js and Express APIs, MongoDB data models and production releases.",

    icon: "Globe",

    features: [
      "React.js and Next.js frontends",
      "Reusable component architecture",
      "Node.js and Express.js APIs",
      "MongoDB schema design",
      "Timed exam interfaces",
      "End-to-end feature ownership",
    ],

    technologies: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
    ],
  },

  {
    id: "backend-api-development",

    title: "Secure Backend & APIs",

    description:
      "REST APIs for sign-in, practice tests, mock exams, results and progress, with JWT authentication, role-based access and server-side validation on every request.",

    icon: "Server",

    features: [
      "REST API design",
      "JWT authentication",
      "Role-based access control",
      "Server-side input validation",
      "AI scoring service integration",
      "Audit logging (FuelEx)",
    ],

    technologies: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT",
      "MongoDB",
    ],
  },

  {
    id: "mobile-app-development",

    title: "Mobile Apps for Android and iOS",

    description:
      "Android and iOS apps in React Native from one shared codebase, on the same API as the web app, released to Google Play and the App Store.",

    icon: "Smartphone",

    features: [
      "React Native shared codebase",
      "Audio recording and upload",
      "Data synced across web and mobile",
      "Offline-first sync (FuelEx)",
      "Play Store and App Store releases",
    ],

    technologies: [
      "React Native",
      "Expo",
      "JavaScript",
      "TypeScript",
      "REST APIs",
    ],
  },

  {
    id: "cloud-deployment",

    title: "Deployment & Production Support",

    description:
      "I deployed and ran the platforms on AWS with Nginx and PM2, and diagnosed and fixed production issues across frontend, backend and mobile.",

    icon: "Cloud",

    features: [
      "AWS deployment",
      "Nginx and PM2 setup",
      "Environment configuration",
      "Production debugging",
      "Release workflows with Git",
    ],

    technologies: [
      "AWS",
      "Nginx",
      "PM2",
      "Git",
    ],
  },

  {
    id: "performance-optimization",

    title: "Performance & Reliability",

    description:
      "Faster pages and queries through database indexing, query optimization, caching, pagination and code splitting, plus automated tests (25+ suites in FuelEx).",

    icon: "Zap",

    features: [
      "Database indexing",
      "Query optimization",
      "Caching",
      "Pagination",
      "Code splitting",
      "Automated testing",
    ],

    technologies: [
      "MongoDB",
      "Node.js",
      "Next.js",
      "TypeScript",
    ],
  },
];

/* =========================================
   DEVELOPMENT PRINCIPLES
========================================= */

export const developmentPrinciples = [
  {
    id: "clean-code",
    title: "Clean & Maintainable Code",
    description:
      "Reusable components and structured code that the next developer can extend safely.",
    icon: "Code2",
  },
  {
    id: "security",
    title: "Security by Default",
    description:
      "Authentication, access control and input validation enforced on the server, not only in the interface.",
    icon: "ShieldCheck",
  },
  {
    id: "ownership",
    title: "End-to-End Ownership",
    description:
      "Responsible for a feature from the database to the release, including fixing it in production.",
    icon: "Layers",
  },
  {
    id: "performance",
    title: "Performance-Oriented Engineering",
    description:
      "Attention to responsiveness, efficient queries and sensible use of resources.",
    icon: "Zap",
  },
  {
    id: "communication",
    title: "Clear Communication",
    description:
      "Open about progress, trade-offs and technical decisions with the rest of the team.",
    icon: "MessagesSquare",
  },
  {
    id: "quality",
    title: "Quality & Reliability",
    description:
      "Testing, debugging and verification throughout development, not only at the end.",
    icon: "CheckCircle",
  },
];
