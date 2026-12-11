import type {
  Project,
  ProjectCategory,
} from "@/types";

/* =========================================
   PORTFOLIO PROJECTS
========================================= */

// Screenshots in public/images/projects/ were provided by the
// owner (the IELTS copy has the work email masked).
//
// Project URLs, dates and current
// deployment statuses require confirmation.
//
// Completed means the described functionality was
// developed. It does not guarantee that a project
// is currently publicly accessible.
//
// Do not render unavailable links or missing images.

export const projects: Project[] = [
  {
    id: "pte-platform",

    slug: "pte-preparation-platform",

    title: "PTE Preparation Platform",

    subtitle:
      "Timed PTE Academic tests with AI-scored feedback, on web, Android and iOS",

    description:
      "A PTE Academic preparation platform where students take timed mock, module and section tests and get AI-scored feedback. I built the web app, the REST API, the database and the deployment.",

    longDescription:
      "Built at Cybrik Solutions, where I owned development from the database to the production server. Students work from one dashboard: they set a target score and exam date, take mock, demo, module and section tests, and practise Speaking, Writing, Reading and Listening. Each submission goes through the API to an AI scoring service, and the result comes back as a score and feedback on the same dashboard. The same backend serves the web app and the Android and iOS apps, so a student's results and progress match on every device.",

    origin: "Company project",

    category: [
      "Full Stack",
      "Frontend",
      "Backend",
    ],

    status: "Completed",

    thumbnail: "/images/projects/pte-dashboard.webp",

    images: [
      "/images/projects/pte-dashboard.webp",
      "/images/projects/pte-guided-learning.webp",
      "/images/projects/pte-listening-tests.webp",
      "/images/projects/pte-section-tests.webp",
      "/images/projects/pte-play-hub-games.webp",
    ],

    technologies: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "React Native",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST APIs",
      "JWT",
      "AWS",
      "Nginx",
      "PM2",
    ],

    highlights: [
      {
        label: "Test engine",
        detail:
          "Mock, demo, module and section tests built from reusable, timed exam components.",
      },
      {
        label: "Speaking recorder",
        detail:
          "The app records the student's spoken answer, uploads the audio to the API and sends it for AI scoring.",
      },
      {
        label: "AI scoring",
        detail:
          "Answers go to an AI scoring service through the backend; the score and feedback are saved with the attempt and shown to the student.",
      },
      {
        label: "Student dashboard",
        detail:
          "Target score, exam date, study sessions, questions attempted, progress per module, recent activity and a link to official Pearson exam booking.",
      },
      {
        label: "Mobile apps",
        detail:
          "Android and iOS apps in React Native from a shared codebase, using the same API as the web app and released to Google Play and the App Store.",
      },
    ],

    flow: {
      title: "System flow",
      caption: "From a test attempt to feedback on the dashboard.",
      steps: [
        {
          label: "Start",
          detail:
            "The student opens a mock, module or section test from the dashboard or a Quick Action.",
        },
        {
          label: "Answer",
          detail:
            "The timed interface collects typed answers, selected options and recorded Speaking audio.",
        },
        {
          label: "Validate and save",
          detail:
            "The Express API checks the token and the input, then stores the attempt in MongoDB.",
        },
        {
          label: "Score",
          detail:
            "The backend sends the answers to the AI scoring service and stores the score and feedback it returns.",
        },
        {
          label: "Report",
          detail:
            "Module progress, results and recent activity update on the web and mobile apps.",
        },
      ],
    },

    safeguards: [
      {
        label: "Authentication",
        detail: "JWT sign-in for every student request.",
      },
      {
        label: "Access control",
        detail:
          "Role-based access control on every API route.",
      },
      {
        label: "Input validation",
        detail:
          "The server validates every submission before it is stored or sent for scoring.",
      },
    ],

    features: [
      "Student dashboard with overall and per-module progress",
      "Mock tests, demo tests, module tests and section tests",
      "Speaking, Writing, Reading and Listening practice",
      "Timed mock examinations",
      "AI-powered scoring and feedback",
      "Audio recording and upload for Speaking practice",
      "Target score, exam date and study session tracking",
      "Recent activity and examination results",
      "Link to official Pearson exam booking",
      "Guided learning: AI coaching for each PTE task type in Writing, Speaking, Reading and Listening",
      "Listening practice by task type with search, filters, bookmarks and per-category progress",
      "Section practice board with completed runs and best scores per skill",
      "Play Hub of short skill games with XP rewards",
      "Android and iOS apps sharing one backend",
    ],

    challenges: [
      "Four skills, several test types and strict timers in one product",
      "Speaking answers are audio files, not text, and must reach the scoring service reliably",
      "Students switch between web and mobile and expect the same progress on both",
      "Keeping database queries and frontend pages fast",
    ],

    solutions: [
      "Reusable examination components across test types",
      "Audio recorded in the app, uploaded to the API, then sent to scoring from the server",
      "One REST API and one MongoDB database behind web, Android and iOS",
      "Database indexes, query optimization, caching, pagination and code splitting",
    ],

    achievements: [
      "Owned frontend, backend, database and deployment",
      "Shipped AI-scored practice for all four PTE skills",
      "Deployed on AWS and released the apps to Google Play and the App Store",
    ],

    role: "Full-Stack Software Development Engineer",

    featured: true,
  },

  {
    id: "ielts-platform",

    slug: "ielts-preparation-platform",

    title: "IELTS Preparation Platform",

    subtitle:
      "Band scores per skill and a final-exam forecast, on web, Android and iOS",

    description:
      "An IELTS preparation platform that gives students a band score for each skill, timed full mock tests and a forecast of their final-exam band range. I built the web app, the REST API, the database and the deployment.",

    longDescription:
      "Built at Cybrik Solutions alongside the PTE platform, on the same backend design. Students practise Writing Task 1 and Task 2, a three-part Speaking interview, four Listening sections and three Reading passages. Each skill shows its own band score. After a full mock test the student gets a verified overall band, and once all four skills are complete the platform shows a predicted band range for the final exam next to the student's target band.",

    origin: "Company project",

    category: [
      "Full Stack",
      "Frontend",
      "Backend",
    ],

    status: "Completed",

    thumbnail: "/images/projects/ielts-landing.webp",

    // The dashboard copy has the work email masked.
    images: [
      "/images/projects/ielts-landing.webp",
      "/images/projects/ielts-platform-dashboard.webp",
      "/images/projects/ielts-play-hub.webp",
      "/images/projects/ielts-games.webp",
      "/images/projects/ielts-learning-hub.webp",
      "/images/projects/ielts-modules-path.webp",
      "/images/projects/ielts-resource-library.webp",
      "/images/projects/ielts-comics.webp",
      "/images/projects/ielts-comics-season.webp",
      "/images/projects/ielts-support.webp",
    ],

    technologies: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "React Native",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST APIs",
      "JWT",
      "AWS",
      "Nginx",
      "PM2",
    ],

    highlights: [
      {
        label: "Skill practice",
        detail:
          "Writing Task 1 and Task 2, a three-part Speaking interview, four Listening sections and three Reading passages, each with its own band score.",
      },
      {
        label: "Assessment overview",
        detail:
          "Overall band set by a full mock test, the student's target band, and a predicted final-exam band range that unlocks when all four skills are complete.",
      },
      {
        label: "AI scoring",
        detail:
          "Answers, including recorded Speaking, are scored through an AI service; the result and feedback are stored with each attempt.",
      },
      {
        label: "Reports",
        detail:
          "A reports page with module performance by skill, so students see which skill holds their overall band back.",
      },
      {
        label: "Mobile apps",
        detail:
          "Android and iOS apps in React Native on the same API, so bands and progress match on every device.",
      },
    ],

    flow: {
      title: "System flow",
      caption: "From a practice attempt to an updated band.",
      steps: [
        {
          label: "Practise",
          detail:
            "The student picks a skill or starts a full mock test from Quick Actions.",
        },
        {
          label: "Submit",
          detail:
            "Answers and Speaking audio go to the Express API, which validates them and stores the attempt.",
        },
        {
          label: "Score",
          detail:
            "The AI scoring service returns a score and feedback for the attempt.",
        },
        {
          label: "Update bands",
          detail:
            "The skill band updates; a full mock sets the verified overall band.",
        },
        {
          label: "Forecast",
          detail:
            "With all four skills done, the dashboard shows the predicted final-exam band range against the target band.",
        },
      ],
    },

    safeguards: [
      {
        label: "Authentication",
        detail: "JWT sign-in on web and mobile.",
      },
      {
        label: "Access control",
        detail:
          "Separate student and administrator roles, checked on the server.",
      },
      {
        label: "Input validation",
        detail:
          "Every submission is validated on the server before storage or scoring.",
      },
    ],

    features: [
      "Assessment overview with overall band score",
      "Target band and predicted final-exam band range",
      "Per-skill band scores for Writing, Speaking, Listening and Reading",
      "Writing Task 1 and Task 2, three-part Speaking interview, four-section Listening and three-passage Reading practice",
      "Learning hub, demo tests, mock tests and section tests",
      "Timed full mock examinations",
      "AI-powered scoring and feedback",
      "Play Hub of short skill games with XP, levels, streaks, a daily challenge and a community leaderboard",
      "Learning hub with module guides, a five-stage learning path and a 91-lesson resource library",
      "Learn English through comics: illustrated episodes with reading progress",
      "Support tickets with replies and status tracking",
      "Audio recording and upload for Speaking practice",
      "Performance reports and progress tracking",
      "Role-based student and administrator access",
    ],

    challenges: [
      "An overall band is only meaningful after a full mock, not after one skill",
      "A forecast needs data from all four skills before it can be shown honestly",
      "Speaking practice depends on recording and uploading audio on many devices",
      "Bands and progress must match on web, Android and iOS",
    ],

    solutions: [
      "Overall band set only by a completed full mock test; skills keep their own bands",
      "Forecast stays locked until all four skills have a score",
      "Audio recorded in the app and sent to scoring from the server",
      "One API and database behind every platform",
    ],

    achievements: [
      "Owned frontend, backend, database and deployment",
      "Shipped band scoring for all four IELTS skills",
      "Deployed on AWS and released the apps to Google Play and the App Store",
    ],

    role: "Full-Stack Software Development Engineer",

    featured: true,
  },

  {
    id: "fuelex-crm",

    slug: "fuelex-crm",

    title: "FuelEx",

    subtitle:
      "Petrol pump management system: operations, inventory, cash and compliance in one app",

    description:
      "A full-stack petrol pump management system I designed and built independently. It digitizes daily operations, fuel inventory, nozzle meter readings, cash reconciliation, customer credit, vendor accounts, bank transactions and compliance reporting, and keeps working offline.",

    longDescription:
      "FuelEx is an independently developed business management solution for petrol pumps. As product owner and sole full-stack developer, I defined the requirements and built the whole system: a Next.js and React frontend installed as a Progressive Web App, a Node.js and Express REST API, and a SQLite database. Staff record meter readings, fuel received, collections and expenses; the owner sees sales, stock, outstanding credit, vendor balances, bank transactions and expected cash in hand on role-based dashboards and produces compliance reports. Entries are saved on the device first and synchronized when the connection returns, so a weak network never stops a shift. Every financial change is audit-logged, data is backed up automatically, and the system is covered by automated tests, including Playwright browser tests.",

    origin: "Personal project",

    category: [
      "Full Stack",
      "Frontend",
      "Backend",
      "CRM",
    ],

    status: "In Development",

    thumbnail: "/images/projects/fuelex-dashboard.webp",

    images: [
      "/images/projects/fuelex-dashboard.webp",
      "/images/projects/fuelex-day-book.webp",
      "/images/projects/fuelex-tank-status.webp",
      "/images/projects/fuelex-reports-dsr.webp",
      "/images/projects/fuelex-inspection-report.webp",
      "/images/projects/fuelex-business-position.webp",
      "/images/projects/fuelex-master-data.webp",
    ],

    // If the dashboard screenshot uses sample figures,
    // say so here, e.g.:
    // note: "Screenshot shows sample data, not a real station's records.",

    technologies: [
      "Next.js",
      "React.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "SQLite",
      "REST APIs",
      "Tailwind CSS",
      "PWA",
      "Offline-first sync",
      "RBAC",
      "Playwright",
      "Automated testing",
      "Git",
    ],

    highlights: [
      {
        label: "Daily operations",
        detail:
          "Nozzle meter readings turn into sales per fuel type (petrol, diesel and speed petrol), with a 14-day and 30-day sales trend on the dashboard.",
      },
      {
        label: "Fuel inventory",
        detail:
          "Book stock per fuel and lubricants, with a Needs Attention list that flags low tanks and days with no entry yet.",
      },
      {
        label: "Cash reconciliation",
        detail:
          "Cash and UPI/card collections, expenses, bank deposits and owner withdrawals add up to an expected cash-in-hand figure that the physical cash count is checked against.",
      },
      {
        label: "Credit, vendors and banks",
        detail:
          "Customer credit accounts with outstanding balances, vendor accounts, and bank transaction records in the same system.",
      },
      {
        label: "Compliance reporting",
        detail:
          "Compliance reports generated from the recorded operational and financial data.",
      },
      {
        label: "Offline-first PWA",
        detail:
          "Installable Progressive Web App; entries are stored on the device and synchronized to the server when the connection returns.",
      },
    ],

    flow: {
      title: "System flow",
      caption: "From a shift's entries to the owner's dashboard.",
      steps: [
        {
          label: "Record",
          detail:
            "Staff enter meter readings, collections and expenses in the PWA.",
        },
        {
          label: "Save locally",
          detail:
            "The entry is stored on the device first, so nothing is lost offline.",
        },
        {
          label: "Sync and check",
          detail:
            "When online, the entry syncs to the Express API, which checks the user's role before accepting it into SQLite.",
        },
        {
          label: "Log and back up",
          detail:
            "Every change is written to the audit log, and data is backed up automatically.",
        },
        {
          label: "Review and report",
          detail:
            "Role-based dashboards show sales, stock, credit, vendor and bank balances and expected cash; compliance reports come from the same data.",
        },
      ],
    },

    safeguards: [
      {
        label: "Role-based access",
        detail:
          "Owner, Manager and Staff permissions are enforced by the server, not only hidden in the interface.",
      },
      {
        label: "Audit log",
        detail: "Keeps a record of changes to financial entries.",
      },
      {
        label: "Backups and tests",
        detail:
          "Automatic backups, 25+ automated test suites and Playwright browser tests.",
      },
    ],

    features: [
      "Daily fuel sales from nozzle meter readings",
      "Fuel and lubricant inventory with low-stock alerts",
      "Cash reconciliation against expected cash in hand",
      "Cash and UPI/card collections",
      "Customer credit and outstanding balances",
      "Vendor accounts",
      "Bank transactions, deposits and owner withdrawals",
      "Compliance reporting",
      "Day Book: an 11-step daily entry from nozzle sales to closing-cash reconciliation, with draft saving",
      "Tank status with dip-method stock, capacity and space left for every tank",
      "Daily Sales Report (DSR) with tank stock, CSV export and print / save as PDF",
      "Inspection report of stock difference by tank against a ±0.5% limit, with Excel export",
      "Finance view of station assets, liabilities and net business position",
      "Master data for machines and nozzles, fuel products, lubricants, staff, customers, suppliers, bank accounts, price history, expense categories and bowsers",
      "Role-based dashboards for Owner, Manager and Staff",
      "Installable Progressive Web App",
      "Offline-first data synchronization",
      "Audit logging and automatic backups",
      "Automated tests and Playwright browser tests",
    ],

    challenges: [
      "Many money flows in one day: cash, UPI, card, credit, vendors, expenses and bank deposits",
      "Petrol pumps often have weak or no internet",
      "Financial records must not change without a trace",
      "Staff must not reach owner-only data",
    ],

    solutions: [
      "Structured daily records that roll up into expected cash in hand",
      "Offline-first PWA with sync to the server",
      "Audit log on every financial change, plus automatic backups",
      "Role checks on the server for every request",
    ],

    achievements: [
      "Owned the product end to end, from requirements to implementation",
      "Built offline-first sync with server-side role checks",
      "Wrote 25+ automated test suites and Playwright browser tests",
    ],

    role: "Product Owner & Full-Stack Developer",

    featured: true,
  },

  {
    id: "fashion-ecommerce",

    slug: "fashion-ecommerce-store",

    title: "Luvé Fashion E-Commerce Store",

    subtitle:
      "A fashion store for women and men with a virtual outfit builder, style quizzes, wishlist, bag and checkout",

    description:
      "Luvé is an online fashion and accessories store I built on my own, with separate women's and men's stores, a searchable catalog with filters, product pages, a wishlist, a bag and checkout, plus a virtual Fit Builder and style quizzes.",

    longDescription:
      "Customers shop separate women's and men's stores, search the catalog and filter it by category, pick a size and quantity on the product page, and save items to a wishlist or add them to the bag. The Fit Builder is a virtual styling room: shoppers layer tops, bottoms, dresses, shoes, bags and jewelry on a model, switch between five skin tones, save the look and add the whole outfit to the bag. A five-question style quiz suggests a direction, and curated outfits can be added to the bag in one step. The live site runs as a demo store: orders are not delivered and nothing is charged.",

    origin: "Personal project",

    category: [
      "E-Commerce",
    ],

    status: "Live",

    // Screenshots of the live demo store, published at
    // the owner's request (Dec 2026).
    thumbnail: "/images/projects/luve-home.webp",

    images: [
      "/images/projects/luve-home.webp",
      "/images/projects/luve-fit-builder.webp",
      "/images/projects/luve-catalog.webp",
      "/images/projects/luve-product.webp",
      "/images/projects/luve-outfits.webp",
      "/images/projects/fashion-store-home.webp",
    ],

    liveUrl: "https://luve-lilac.vercel.app/",

    // Read from the live build (React bundle built with
    // Vite, Razorpay checkout script, served by Vercel).
    // Owner to confirm; add the database once confirmed.
    technologies: ["React", "Vite", "Razorpay", "Vercel"],

    highlights: [
      {
        label: "Discovery",
        detail:
          "A product catalog with filters, so customers narrow the range instead of scrolling through it.",
      },
      {
        label: "Wishlist and cart",
        detail:
          "Customers save items for later or add them to the cart before checkout.",
      },
      {
        label: "Checkout",
        detail:
          "A checkout flow that hands payment to a payment gateway.",
      },
      {
        label: "Fit Builder",
        detail:
          "A virtual styling room: layer tops, bottoms, dresses, shoes, bags and jewelry on a model, switch skin tones, save the look and add the outfit to the bag.",
      },
      {
        label: "Style quizzes",
        detail:
          "A five-question vibe quiz (women) and style quiz (men) that point shoppers to a style direction.",
      },
    ],

    flow: {
      title: "Shopping flow",
      caption: "From the home page to a paid order.",
      steps: [
        {
          label: "Browse",
          detail: "The customer browses the product catalog.",
        },
        {
          label: "Filter",
          detail: "Filters narrow the catalog to matching products.",
        },
        {
          label: "Save or add",
          detail: "Products go to the wishlist or the cart.",
        },
        {
          label: "Pay",
          detail:
            "Checkout collects order details and sends the customer to the payment gateway.",
        },
      ],
    },

    features: [
      "Separate women's and men's stores",
      "Catalog with search and category filters",
      "Product pages with size, quantity, stock and Buy Now",
      "Wishlist and shopping bag",
      "Fit Builder: virtual outfit try-on with five skin tones and saved looks",
      "Five-question vibe and style quizzes",
      "Curated outfits added to the bag in one step",
      "\"Ask Aria\" styling assistant",
      "Order tracking, size guide and FAQ pages",
      "Checkout workflow with payment-gateway integration",
    ],

    achievements: [
      "Built a complete purchase flow, from browsing to payment",
      "Implemented product filtering and a wishlist",
      "Integrated payment-gateway checkout",
    ],

    role: "Independent Software Developer",

    featured: true,
  },
];

/* =========================================
   SCREENSHOT SIZES
   Intrinsic pixel sizes of the screenshots, used
   to frame them without cropping. Add an entry
   when adding a screenshot.
========================================= */

export const screenshotSizes: Record<string, [number, number]> = {
  "/images/projects/pte-platform-dashboard.webp": [1877, 728],
  "/images/projects/pte-dashboard.webp": [1907, 887],
  "/images/projects/pte-guided-learning.webp": [1867, 857],
  "/images/projects/pte-listening-tests.webp": [1560, 890],
  "/images/projects/pte-section-tests.webp": [1595, 898],
  "/images/projects/pte-play-hub-games.webp": [1235, 765],
  "/images/projects/ielts-platform-dashboard.webp": [1890, 902],
  "/images/projects/ielts-landing.webp": [1741, 830],
  "/images/projects/ielts-play-hub.webp": [1521, 885],
  "/images/projects/ielts-games.webp": [825, 897],
  "/images/projects/ielts-learning-hub.webp": [782, 443],
  "/images/projects/ielts-modules-path.webp": [805, 800],
  "/images/projects/ielts-resource-library.webp": [788, 812],
  "/images/projects/ielts-comics.webp": [802, 872],
  "/images/projects/ielts-comics-season.webp": [801, 552],
  "/images/projects/ielts-support.webp": [818, 512],
  "/images/projects/fuelex-tank-status.webp": [1868, 820],
  "/images/projects/fuelex-dashboard.webp": [1863, 897],
  "/images/projects/fuelex-reports-dsr.webp": [1892, 897],
  "/images/projects/fuelex-inspection-report.webp": [1850, 887],
  "/images/projects/fuelex-master-data.webp": [1908, 832],
  "/images/projects/fuelex-business-position.webp": [1896, 875],
  "/images/projects/fuelex-day-book.webp": [1862, 857],
  "/images/projects/fashion-store-home.webp": [1600, 714],
  "/images/projects/luve-home.webp": [1800, 1125],
  "/images/projects/luve-fit-builder.webp": [1800, 1125],
  "/images/projects/luve-catalog.webp": [1800, 1125],
  "/images/projects/luve-product.webp": [1800, 1125],
  "/images/projects/luve-outfits.webp": [1800, 1125],
};

/* =========================================
   PROJECT FILTER CATEGORIES
========================================= */

export type ProjectFilterCategory =
  | "All"
  | ProjectCategory;

export const projectCategories:
  ProjectFilterCategory[] = [
    "All",
    "Full Stack",
    "Frontend",
    "Backend",
    "Mobile App",
    "CRM",
    "E-Commerce",
    "AI & Data Science",
  ];

/* =========================================
   PROJECT UTILITIES
========================================= */

export const getFeaturedProjects = (): Project[] => {
  return projects.filter(
    (project) => project.featured
  );
};

export const getProjectBySlug = (
  slug: string
): Project | undefined => {
  return projects.find(
    (project) => project.slug === slug
  );
};

export const getProjectById = (
  id: string
): Project | undefined => {
  return projects.find(
    (project) => project.id === id
  );
};

export const getRelatedProjects = (
  slug: string,
  limit = 3
): Project[] => {
  const currentProject = getProjectBySlug(slug);

  if (!currentProject || limit <= 0) {
    return [];
  }

  return projects
    .filter((project) => project.slug !== slug)
    .map((project) => ({
      project,
      score: project.category.filter((category) =>
        currentProject.category.includes(category)
      ).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.project);
};

export const getAvailableProjectCategories =
  (): ProjectFilterCategory[] => {
    return projectCategories.filter(
      (category) =>
        category === "All" ||
        projects.some((project) =>
          project.category.includes(category)
        )
    );
  };
