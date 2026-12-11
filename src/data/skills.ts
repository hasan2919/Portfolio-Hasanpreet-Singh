import type { SkillCategory } from "@/types";

/* =========================================
   TECHNICAL SKILLS
========================================= */

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    title: "Programming Languages",
    icon: "Code2",
    skills: [
      { name: "JavaScript (ES6+)" },
      { name: "TypeScript" },
      { name: "Python" },
      { name: "SQL" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    icon: "Monitor",
    skills: [
      { name: "React.js" },
      { name: "Next.js" },
      { name: "Redux Toolkit" },
      { name: "Three.js" },
      { name: "WebGL / 3D Graphics" },
      { name: "Tailwind CSS" },
      { name: "HTML5" },
      { name: "CSS3" },
      { name: "Responsive Web Design" },
    ],
  },
  {
    id: "backend",
    title: "Backend Development",
    icon: "Server",
    skills: [
      { name: "Node.js" },
      { name: "Express.js" },
      { name: "REST APIs" },
      { name: "JWT Authentication" },
      { name: "Role-Based Access Control" },
      { name: "API Integration" },
      { name: "Server-Side Validation" },
    ],
  },
  {
    id: "mobile",
    title: "Mobile App Development",
    icon: "Smartphone",
    skills: [
      { name: "React Native" },
      { name: "Expo" },
      { name: "Android Development" },
      { name: "iOS Development" },
      { name: "Cross-Platform Development" },
      { name: "Offline-First Architecture" },
    ],
  },
  {
    id: "database",
    title: "Databases",
    icon: "Database",
    skills: [
      { name: "MongoDB" },
      { name: "PostgreSQL" },
      { name: "MySQL" },
      { name: "SQLite" },
      { name: "Firebase" },
      { name: "Database Design" },
      { name: "Query Optimization" },
      { name: "Database Indexing" },
    ],
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    icon: "Cloud",
    skills: [
      { name: "AWS EC2" },
      { name: "AWS S3" },
      { name: "Docker" },
      { name: "GitHub Actions" },
      { name: "CI/CD" },
      { name: "Nginx" },
      { name: "PM2" },
      { name: "Production Deployment" },
    ],
  },
  {
    id: "tools",
    title: "Development Tools",
    icon: "Wrench",
    skills: [
      { name: "Git" },
      { name: "GitHub" },
      { name: "VS Code" },
      { name: "npm" },
      { name: "Automated Testing" },
      { name: "Debugging" },
    ],
  },
  {
    id: "engineering",
    title: "Software Engineering",
    icon: "Layers",
    skills: [
      { name: "System Architecture" },
      { name: "Performance Optimization" },
      { name: "Caching" },
      { name: "Pagination" },
      { name: "Code Splitting" },
      { name: "Secure API Design" },
      { name: "AI Service Integration" },
      { name: "Data Synchronization" },
      { name: "Audit Logging" },
      { name: "Backup and Recovery" },
    ],
  },
];

/* =========================================
   PRIMARY TECHNOLOGIES
========================================= */

export const primarySkills: string[] = [
  "JavaScript",
  "TypeScript",
  "Python",
  "React.js",
  "Next.js",
  "Three.js",
  "Node.js",
  "Express.js",
  "React Native",
  "MongoDB",
  "PostgreSQL",
  "AWS",
  "Docker",
  "Git",
];

/* =========================================
   CORE EXPERTISE
========================================= */

export const coreExpertise = [
  {
    id: "full-stack",
    title: "Full-Stack Development",
    description:
      "Building scalable, responsive and production-ready web applications from frontend to backend.",
    icon: "Layers",
  },
  {
    id: "mobile-development",
    title: "Mobile App Development",
    description:
      "Developing cross-platform Android and iOS applications using React Native and Expo.",
    icon: "Smartphone",
  },
  {
    id: "backend-engineering",
    title: "Backend Engineering",
    description:
      "Designing secure REST APIs, authentication systems and reliable backend architectures.",
    icon: "Server",
  },
  {
    id: "cloud-deployment",
    title: "Cloud & Deployment",
    description:
      "Deploying and maintaining production applications using AWS, Docker and CI/CD workflows.",
    icon: "Cloud",
  },
  {
    id: "performance",
    title: "Performance Optimization",
    description:
      "Improving application performance through caching, indexing, query optimization and code splitting.",
    icon: "Zap",
  },
  {
    id: "software-architecture",
    title: "Software Architecture",
    description:
      "Building maintainable systems with reusable components, secure access control and reliable data management.",
    icon: "Network",
  },
];
