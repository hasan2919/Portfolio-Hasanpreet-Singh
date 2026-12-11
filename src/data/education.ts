import type { Education } from "@/types";

/* =========================================
   EDUCATIONAL QUALIFICATIONS
========================================= */

// Admission dates, graduation dates and university
// affiliation require final confirmation.
// Do not display unconfirmed information in the UI.

export const education: Education[] = [
  {
    id: "btech-cse",

    institution: "Ludhiana Group of Colleges",

    degree: "Bachelor of Technology (B.Tech)",

    specialization: "Computer Science and Engineering",

    startDate: "",

    endDate: "",

    location: "Punjab, India",

    description:
      "Currently pursuing the final year of a Bachelor of Technology in Computer Science and Engineering while gaining practical industry experience in full-stack software development, mobile application development and production software engineering.",
  },
];

/* =========================================
   CURRENT ACADEMIC STATUS
========================================= */

export const academicStatus = {
  degree: "B.Tech",

  specialization: "Computer Science and Engineering",

  institution: "Ludhiana Group of Colleges",

  status: "Pursuing",

  currentYear: "Final Year",

  university: "",

  expectedGraduation: "",

  availableForEmployment: true,

  immediateJoiner: true,
};

/* =========================================
   TECHNICAL LEARNING INTERESTS
========================================= */

export const academicInterests = [
  {
    id: "programming",
    title: "Programming and Problem Solving",
    icon: "Code2",
  },
  {
    id: "software-engineering",
    title: "Software Engineering",
    icon: "Layers",
  },
  {
    id: "database-management",
    title: "Database Management Systems",
    icon: "Database",
  },
  {
    id: "computer-networks",
    title: "Computer Networks",
    icon: "Network",
  },
  {
    id: "web-development",
    title: "Web Technologies",
    icon: "Globe",
  },
  {
    id: "artificial-intelligence",
    title: "Artificial Intelligence",
    icon: "Brain",
  },
  {
    id: "cloud-computing",
    title: "Cloud Computing",
    icon: "Cloud",
  },
  {
    id: "system-design",
    title: "System Design",
    icon: "Workflow",
  },
];

/* =========================================
   EDUCATION HIGHLIGHTS
========================================= */

export const educationHighlights = [
  {
    id: "industry-experience",

    title: "Academic and Industry Experience",

    description:
      "Combining computer science education with nearly two years of practical software development experience.",

    icon: "BriefcaseBusiness",
  },
  {
    id: "practical-learning",

    title: "Project-Based Learning",

    description:
      "Applying technical knowledge to real-world web applications, mobile applications, CRM systems and e-commerce platforms.",

    icon: "Laptop",
  },
  {
    id: "continuous-learning",

    title: "Continuous Technical Learning",

    description:
      "Continuously exploring modern development frameworks, software architecture, cloud technologies and engineering best practices.",

    icon: "BookOpen",
  },
];
