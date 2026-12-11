import type { Experience } from "@/types";

/* =========================================
   PROFESSIONAL EXPERIENCE
========================================= */

// NOTE: employmentType, location, startDate, endDate and current are
// provisional and have not been confirmed yet. `current: false` is only a
// technical default required by the Experience interface; it does NOT mean
// the employment has ended. The UI must not display empty or unconfirmed
// values, or infer employment status from them.

export const experiences: Experience[] = [
  {
    id: "cybrik-solutions",

    company: "Cybrik Solutions",

    role: "Software Development Engineer",

    employmentType: "To be confirmed",

    location: "",

    startDate: "",

    endDate: "",

    current: false,

    description:
      "Worked on the end-to-end development of production IELTS and PTE preparation platforms, including their web applications, backend infrastructure, REST APIs, database architecture, cross-platform mobile applications and cloud deployments.",

    responsibilities: [
      "Owned the end-to-end development of the company's IELTS and PTE preparation platforms using React, Next.js, Node.js and Express.js.",

      "Developed and maintained responsive web applications with reusable components and scalable frontend architecture.",

      "Built Android and iOS applications using React Native from a shared codebase.",

      "Designed secure REST APIs for user authentication, practice tests, mock examinations, results and student progress tracking.",

      "Implemented JWT authentication, role-based access control and server-side input validation.",

      "Integrated AI-powered scoring and feedback services into web and mobile applications.",

      "Developed timed examination interfaces and audio recording functionality for Speaking practice modules.",

      "Designed database structures and optimized application performance through database indexing, query optimization, caching and pagination.",

      "Improved frontend performance through code splitting and application optimization.",

      "Maintained synchronization of student accounts, examination results and progress across web and mobile platforms.",

      "Managed production deployments on AWS and application releases to the Google Play Store and Apple App Store.",

      "Diagnosed and resolved production issues across frontend, backend and mobile applications.",

      "Maintained Git version control, technical documentation and software release workflows.",
    ],

    technologies: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "Node.js",
      "Express.js",
      "React Native",
      "REST APIs",
      "MongoDB",
      "JWT",
      "AWS",
      "Nginx",
      "PM2",
      "Git",
    ],
  },
];

/* =========================================
   PROFESSIONAL HIGHLIGHTS
========================================= */

export const professionalHighlights = [
  {
    id: "end-to-end-ownership",
    title: "End-to-End Product Ownership",
    description:
      "Owned development across frontend, backend, databases, mobile applications and production deployments.",
    icon: "Layers",
  },
  {
    id: "production-applications",
    title: "Production Application Development",
    description:
      "Built and maintained real-world web and mobile applications designed for production environments.",
    icon: "Rocket",
  },
  {
    id: "cross-platform",
    title: "Cross-Platform Engineering",
    description:
      "Developed applications for web, Android and iOS with shared backend services and synchronized user data.",
    icon: "Smartphone",
  },
  {
    id: "secure-backend",
    title: "Secure Backend Development",
    description:
      "Designed REST APIs with JWT authentication, role-based access control and input validation.",
    icon: "ShieldCheck",
  },
  {
    id: "ai-integration",
    title: "AI Service Integration",
    description:
      "Integrated AI-powered scoring and feedback services into language examination preparation applications.",
    icon: "Brain",
  },
  {
    id: "performance",
    title: "Performance Optimization",
    description:
      "Improved application efficiency through caching, indexing, query optimization, pagination and code splitting.",
    icon: "Zap",
  },
  {
    id: "deployment",
    title: "Production Deployment",
    description:
      "Handled AWS deployments and mobile application releases to the Play Store and App Store.",
    icon: "Cloud",
  },
  {
    id: "problem-solving",
    title: "Technical Problem Solving",
    description:
      "Diagnosed production issues and maintained reliable application functionality across multiple platforms.",
    icon: "Wrench",
  },
];

/* =========================================
   PROFESSIONAL EXPERIENCE UTILITIES
========================================= */

export const getExperienceTechnologies = (): string[] => {
  return Array.from(
    new Set(
      experiences.flatMap(
        (experience) => experience.technologies
      )
    )
  );
};
