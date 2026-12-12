import type {
  PersonalInfo,
  SocialLink,
  PortfolioStat,
} from "@/types";

/* =========================================
   PERSONAL INFORMATION
========================================= */

export const personalInfo: PersonalInfo = {
  name: "Hasanpreet Singh",

  title: "Full-Stack Software Development Engineer",

  tagline:
    "Building scalable web applications, powerful backend systems and seamless mobile experiences.",

  summary:
    "I'm a Full-Stack Software Development Engineer with nearly 2 years of experience building and shipping production web and mobile applications using React, Next.js, Node.js and React Native. I specialize in developing scalable applications, designing secure REST APIs, optimizing system performance and delivering end-to-end software solutions. My experience includes education technology platforms, CRM systems, e-commerce applications and cross-platform mobile development.",

  location: "Ludhiana, Punjab, India",

  email: "hasan032919@gmail.com",

  profileImage: "/images/profile/hasanpreet-singh.webp",

  resumeUrl: "/resume/resume.pdf",

  yearsOfExperience: "Nearly 2 Years",

  availability: "Available to Join Immediately",

  openToWork: true,

  roles: [
    "Full-Stack Developer",
    "Software Development Engineer",
    "React Developer",
    "Next.js Developer",
    "Node.js Developer",
    "React Native Developer",
  ],
};

/* =========================================
   ABOUT ME
========================================= */

export const aboutMe = {
  heading: "Turning Ideas Into Real-World Software",

  paragraphs: [
    "I'm a passionate Full-Stack Software Development Engineer with nearly 2 years of industry experience building production-ready web and mobile applications.",

    "At Cybrik Solutions, I owned the end-to-end development of IELTS and PTE preparation platforms, including their frontend, backend APIs, database architecture, AWS deployment and Android and iOS applications.",

    "My technical experience includes secure authentication, role-based access control, AI service integration, database optimization, offline-first applications, automated testing and production deployments.",

    "Beyond my professional work, I enjoy building practical software solutions such as FuelEx, a petrol pump management system I own end to end as product owner and full-stack developer, and a fashion e-commerce platform.",

    "I'm currently pursuing my final-year B.Tech in Computer Science and Engineering at Ludhiana Group of Colleges and actively exploring new software engineering opportunities.",
  ],

  interests: [
    "Full-Stack Development",
    "Mobile Application Development",
    "System Design",
    "Cloud Computing",
    "Artificial Intelligence",
    "Software Architecture",
    "Performance Optimization",
  ],
};

/* =========================================
   SOCIAL MEDIA LINKS
========================================= */

export const githubProfile = {
  username: "hasan2919",
  url: "https://github.com/hasan2919",
};

export const socialLinks: SocialLink[] = [
  {
    name: "GitHub",
    url: githubProfile.url,
    icon: "GitHub",
  },
  {
    name: "Email",
    url: `mailto:${personalInfo.email}`,
    icon: "Mail",
  },

  // Add LinkedIn only once the real profile URL is provided.
];

/* =========================================
   PROFESSIONAL STATISTICS
========================================= */

export const portfolioStats: PortfolioStat[] = [
  {
    id: "experience",
    label: "Industry Experience",
    value: "~2 Years",
    icon: "BriefcaseBusiness",
  },
  {
    id: "platforms",
    label: "Platforms Shipped: Web, Android, iOS",
    value: "3",
    icon: "Layers",
  },
  {
    id: "test-suites",
    label: "FuelEx Automated Test Suites",
    value: "25+",
    icon: "ShieldCheck",
  },
  {
    id: "availability",
    label: "Joining Availability",
    value: "Immediate",
    icon: "CalendarCheck",
  },
];

/* =========================================
   CAREER OBJECTIVES
========================================= */

export const careerObjectives = {
  openToWork: true,

  immediateJoiner: true,

  preferredRoles: [
    "Software Development Engineer",
    "Full-Stack Developer",
    "React Developer",
    "Node.js Developer",
    "React Native Developer",
  ],

  description:
    "Looking for opportunities to contribute to innovative software products, solve challenging engineering problems and grow as a software development engineer.",
};
