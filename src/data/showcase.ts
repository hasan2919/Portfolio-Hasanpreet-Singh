import { getProjectBySlug } from "@/data/projects";
import type { ProjectStatus } from "@/types";

/* =========================================
   PROJECT SHOWCASE
   The order and wording of the projects section
   (home page and /projects). Every statement here
   comes from projects.ts or experience.ts; nothing
   is invented. Detail pages still use projects.ts.
========================================= */

export type ShowcaseKind = "system" | "web" | "mobile" | "ecommerce";

export const showcaseKindLabel: Record<ShowcaseKind, string> = {
  system: "Full-stack system",
  web: "Web application",
  mobile: "Mobile application",
  ecommerce: "E-commerce website",
};

export type ShowcaseMedia =
  | {
      type: "browser";
      /** First image is the hero; every image is shown in the gallery. */
      images: Shot[];
      /** Draw the hero inside a browser window (default) or bare. */
      frame?: "browser" | "none";
    }
  | {
      type: "phone";
      /** Real app screenshots, when available. */
      screens: { src: string; alt: string }[];
      /** Shown in the phone frames when there are no screenshots yet. */
      platforms: string[];
    };

export type Shot = {
  src: string;
  alt: string;
  /** Intrinsic [width, height]; falls back to screenshotSizes. */
  size?: [number, number];
  /** A portrait phone screen, shown in the phone strip. */
  phone?: boolean;
  /** Short label under the thumbnail. */
  caption?: string;
};

export type ShowcaseLink = {
  label: string;
  href: string;
  kind: "case-study" | "live" | "github" | "store";
};

export type ShowcaseProject = {
  id: string;
  kind: ShowcaseKind;
  title: string;
  category: string;
  summary: string;
  role: string;
  context: string;
  responsibilities: string[];
  stack: string[];
  features: string[];
  /** Left out when the owner has not said. */
  status?: ProjectStatus | "Released";
  media: ShowcaseMedia;
  links: ShowcaseLink[];
};

/** "/images/projects/fuelex-day-book.webp" → "day book" */
function labelFromPath(src: string) {
  return src
    .replace(/^.*\//, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/^(fuelex|ielts|pte|luve|fashion)-/, "")
    .replace(/-/g, " ");
}

/**
 * Every screenshot of the given case studies: the curated ones first
 * (with their written alt text), then the rest, without duplicates.
 */
function allShots(curated: Shot[], slugs: string[], name: string): Shot[] {
  const seen = new Set(curated.map((shot) => shot.src));
  const extra: Shot[] = [];
  for (const slug of slugs) {
    for (const src of getProjectBySlug(slug)?.images ?? []) {
      if (seen.has(src)) continue;
      seen.add(src);
      extra.push({ src, alt: `${name} screenshot: ${labelFromPath(src)}` });
    }
  }
  return [...curated, ...extra];
}

export const showcaseProjects: ShowcaseProject[] = [
  {
    id: "fuelex",
    kind: "system",
    title: "FuelEx",
    category: "Petrol pump management system · ERP & CRM",
    summary:
      "A business management system for petrol pumps: daily fuel sales, stock, cash reconciliation, credit, vendor and bank accounts, and compliance reports, built to keep working on a weak network.",
    role: "Product Owner & Full-Stack Developer",
    context: "Independent product",
    responsibilities: [
      "Defined the requirements and built the whole system as the sole developer.",
      "Built the Next.js and React frontend, installed as a Progressive Web App.",
      "Designed the Node.js and Express REST API and the SQLite database.",
      "Implemented offline-first entry: data is saved on the device and synced when the connection returns.",
      "Added role-based access, audit logging of every financial change and automatic backups.",
      "Covered the system with automated tests, including Playwright browser tests.",
    ],
    stack: ["Next.js", "React.js", "TypeScript", "Node.js", "Express.js", "SQLite", "Tailwind CSS", "PWA", "Playwright"],
    features: [
      "Day Book: an 11-step daily entry from nozzle sales to closing-cash reconciliation",
      "Fuel and lubricant inventory with tank status and low-stock alerts",
      "Cash reconciliation against expected cash in hand",
      "Customer credit, vendor accounts and bank transactions",
      "Daily Sales Report and inspection report with CSV / Excel export",
      "Role-based dashboards for staff and owner",
    ],
    status: "In Development",
    media: {
      type: "browser",
      images: allShots(
        [
          { src: "/images/projects/fuelex-dashboard.webp", alt: "FuelEx dashboard with fuel stock, today's collections and items that need attention" },
          { src: "/images/projects/fuelex-day-book.webp", alt: "FuelEx Day Book daily entry screen" },
          { src: "/images/projects/fuelex-tank-status.webp", alt: "FuelEx tank status with stock and capacity per tank" },
          { src: "/images/projects/fuelex-reports-dsr.webp", alt: "FuelEx Daily Sales Report" },
        ],
        ["fuelex-crm"],
        "FuelEx"
      ),
    },
    links: [{ label: "View case study", href: "/projects/fuelex-crm", kind: "case-study" }],
  },
  {
    id: "pte-platform",
    kind: "web",
    title: "PTE Preparation Platform",
    category: "EdTech web platform · Cybrik Solutions",
    summary:
      "A PTE Academic preparation platform where students take timed mock, demo, module and section tests, practise every skill and get AI-scored feedback on one dashboard.",
    role: "Full-Stack Software Development Engineer",
    context: "Company project · Cybrik Solutions",
    responsibilities: [
      "Owned development from the database to the production server with React, Next.js, Node.js and Express.js.",
      "Built reusable, timed exam components for mock, demo, module and section tests.",
      "Built the Speaking recorder: audio is recorded, uploaded to the API and sent for AI scoring.",
      "Designed secure REST APIs with JWT authentication, role-based access control and server-side validation.",
      "Optimised performance with indexing, query optimisation, caching, pagination and code splitting.",
      "Managed production deployments on AWS with Nginx and PM2.",
    ],
    stack: ["React.js", "Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB", "REST APIs", "JWT", "AWS", "Nginx", "PM2"],
    features: [
      "Mock, demo, module and section tests with strict timers",
      "AI-powered scoring and feedback for Speaking, Writing, Reading and Listening",
      "Guided learning with AI coaching for each PTE task type",
      "Dashboard with target score, exam date, module progress and recent activity",
      "Listening practice by task type with search, filters and bookmarks",
      "Section practice board with best scores and a Play Hub of skill games",
    ],
    status: "Completed",
    media: {
      type: "browser",
      images: allShots(
        [
          { src: "/images/projects/pte-dashboard.webp", alt: "PTE platform student dashboard with module progress" },
          { src: "/images/projects/pte-section-tests.webp", alt: "PTE section practice board with best scores" },
        ],
        ["pte-preparation-platform"],
        "PTE platform"
      ),
    },
    links: [{ label: "View case study", href: "/projects/pte-preparation-platform", kind: "case-study" }],
  },
  {
    id: "ielts-platform",
    kind: "web",
    title: "IELTS Preparation Platform",
    category: "EdTech web platform · Cybrik Solutions",
    summary:
      "An IELTS preparation platform that gives students a band score for each skill, timed full mock tests and a forecast of their final-exam band range, built on the same backend design as the PTE platform.",
    role: "Full-Stack Software Development Engineer",
    context: "Company project · Cybrik Solutions",
    responsibilities: [
      "Built the web app, the REST API, the database and the deployment.",
      "Built practice for Writing Task 1 and 2, a three-part Speaking interview, four Listening sections and three Reading passages.",
      "Integrated AI scoring for every skill, including recorded Speaking answers.",
      "Set the overall band only from a full mock test and kept the forecast locked until all four skills are done.",
      "Implemented JWT authentication and separate student and administrator roles checked on the server.",
      "Deployed on AWS with Nginx and PM2.",
    ],
    stack: ["React.js", "Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB", "REST APIs", "JWT", "AWS", "Nginx", "PM2"],
    features: [
      "Per-skill band scores for Writing, Speaking, Listening and Reading",
      "Target band and predicted final-exam band range",
      "Timed full mock examinations with AI-powered scoring and feedback",
      "Learning hub with a five-stage path and a 91-lesson resource library",
      "Play Hub skill games with XP, streaks and a leaderboard",
      "Learn English through comics, support tickets and progress reports",
    ],
    status: "Completed",
    media: {
      type: "browser",
      images: allShots(
        [
          { src: "/images/projects/ielts-platform-dashboard.webp", alt: "IELTS platform dashboard with band scores per skill" },
          { src: "/images/projects/ielts-play-hub.webp", alt: "IELTS Play Hub with skill games and XP" },
        ],
        ["ielts-preparation-platform"],
        "IELTS platform"
      ),
    },
    links: [{ label: "View case study", href: "/projects/ielts-preparation-platform", kind: "case-study" }],
  },
  {
    id: "exam-mobile-apps",
    kind: "mobile",
    title: "IELTS & PTE Mobile Applications",
    category: "Android & iOS apps · Cybrik Solutions",
    summary:
      "Android and iOS apps for the IELTS and PTE platforms, built with React Native from one shared codebase and connected to the same backend, so a student's account, results and progress follow them between web and mobile.",
    role: "Full-Stack Software Development Engineer",
    context: "Company project · Cybrik Solutions",
    responsibilities: [
      "Built the Android and iOS apps with React Native from a shared codebase.",
      "Connected the apps to the shared REST APIs and JWT authentication used by the web platforms.",
      "Integrated AI-powered scoring and feedback into the mobile apps.",
      "Kept student accounts, exam results and progress synchronised across web and mobile.",
      "Managed releases to the Google Play Store and Apple App Store.",
    ],
    stack: ["React Native", "JavaScript", "TypeScript", "REST APIs", "JWT", "Node.js", "MongoDB"],
    features: [
      "Practice and mock-test modules on Android and iOS",
      "AI-scored feedback inside the apps",
      "Audio recording for Speaking practice",
      "One account and synced progress across web and mobile",
    ],
    status: "Released",
    media: {
      type: "browser",
      frame: "none",
      images: [
        { src: "/images/projects/exam-app-home.webp", alt: "IELTS app home with the overall band, per-skill bands, streak and level", size: [720, 1280], phone: true, caption: "IELTS home" },
        { src: "/images/projects/exam-app-skills.webp", alt: "IELTS app skill cards with bands and tests completed", size: [720, 1280], phone: true, caption: "IELTS skills" },
        { src: "/images/projects/exam-app-writing-report.webp", alt: "AI-scored Writing test report with a band breakdown", size: [720, 1280], phone: true, caption: "IELTS Writing" },
        { src: "/images/projects/exam-app-play-hub.webp", alt: "IELTS Play Hub with XP, daily challenge and streak", size: [720, 1280], phone: true, caption: "IELTS Play Hub" },
        { src: "/images/projects/exam-app-pte-home.webp", alt: "Illustration with sample data: PTE app home with overall score, target score, exam date and per-skill scores", size: [720, 1280], phone: true, caption: "PTE home" },
        { src: "/images/projects/exam-app-pte-tests.webp", alt: "Illustration with sample data: PTE mock, section and demo tests", size: [720, 1280], phone: true, caption: "PTE tests" },
        { src: "/images/projects/exam-app-pte-speaking.webp", alt: "Illustration with sample data: PTE Read Aloud question recording a spoken answer", size: [720, 1280], phone: true, caption: "PTE Speaking" },
        { src: "/images/projects/exam-app-pte-report.webp", alt: "Illustration with sample data: AI-scored PTE Speaking result with feedback and module progress", size: [720, 1280], phone: true, caption: "PTE score" },
      ],
    },
    links: [
      { label: "IELTS case study", href: "/projects/ielts-preparation-platform", kind: "case-study" },
      { label: "PTE case study", href: "/projects/pte-preparation-platform", kind: "case-study" },
    ],
  },
  {
    id: "fresho",
    kind: "system",
    title: "Fresho",
    category: "Quick-commerce grocery platform · mobile app, API & dashboard",
    summary:
      "Groceries at your door in minutes: an Android and iOS app for customers and delivery riders, a REST API, and a web dashboard for store staff. Customers browse about 200 products from local stores, check out with Cash on Delivery and track each order to the door on a map.",
    role: "Full-Stack Developer",
    context: "Mobile app · REST API · admin dashboard",
    responsibilities: [
      "Built the customer and rider app for Android and iOS with React Native and Expo.",
      "Built the Node.js and Express 5 REST API on PostgreSQL, packaged with Docker.",
      "Priced the cart and the final order with the same code, so the total a customer sees is exactly what they pay.",
      "Placed each order in a single database transaction, so stock can never be oversold.",
      "Built the React dashboard where store staff manage orders, products, stock, coupons and customers.",
      "Covered the API with 42 integration tests (Vitest and Supertest) and built the apps with EAS Build.",
    ],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "TanStack Query",
      "Zustand",
      "Node.js",
      "Express 5",
      "PostgreSQL",
      "Zod",
      "JWT",
      "Docker",
      "React 19",
      "Vite",
      "Vitest",
    ],
    features: [
      "Delivery location, product browsing and search across local stores",
      "Search that copes with partial words, typos and Hindi spellings (\"panir\", \"aata\")",
      "Cart with coupons and Cash on Delivery checkout",
      "Live order tracking on a map (Leaflet and OpenStreetMap)",
      "Rider mode in the same app for delivery partners",
      "Staff dashboard for orders, products, stock, coupons and customers",
    ],
    media: {
      type: "browser",
      frame: "none",
      images: [
        { src: "/images/projects/fresho-showcase-hero.webp", alt: "Fresho: groceries at your door in minutes, shown on three phones", size: [1800, 1013] },
        { src: "/images/projects/fresho-showcase-browse.webp", alt: "Fresho browsing: categories, product listing, product details and search", size: [1800, 1125] },
        { src: "/images/projects/fresho-showcase-ordering.webp", alt: "Fresho ordering: cart, checkout, order placed and live tracking", size: [1800, 1125] },
        { src: "/images/projects/fresho-showcase-onboarding.webp", alt: "Fresho onboarding: welcome, sign in, create account and delivery location", size: [1800, 1125] },
        { src: "/images/projects/fresho-showcase-account.webp", alt: "Fresho account: my orders, order details, offers and profile", size: [1800, 1125] },
        { src: "/images/projects/fresho-screen-01-onboarding.webp", alt: "Fresho app: welcome screen", size: [720, 1558], phone: true, caption: "Welcome" },
        { src: "/images/projects/fresho-screen-02-sign-in.webp", alt: "Fresho app: sign in with a one-tap demo account", size: [720, 1558], phone: true, caption: "Sign in" },
        { src: "/images/projects/fresho-screen-03-create-account.webp", alt: "Fresho app: create account", size: [720, 1558], phone: true, caption: "Create account" },
        { src: "/images/projects/fresho-screen-04-delivery-location.webp", alt: "Fresho app: choose a delivery location", size: [720, 1558], phone: true, caption: "Delivery location" },
        { src: "/images/projects/fresho-screen-05-home.webp", alt: "Fresho app: home with the nearest store and aisles", size: [720, 1558], phone: true, caption: "IELTS home" },
        { src: "/images/projects/fresho-screen-06-offers-and-aisles.webp", alt: "Fresho app: rotating offers and aisles", size: [720, 1558], phone: true, caption: "Offers & aisles" },
        { src: "/images/projects/fresho-screen-07-categories.webp", alt: "Fresho app: all categories", size: [720, 1558], phone: true, caption: "Categories" },
        { src: "/images/projects/fresho-screen-08-product-listing.webp", alt: "Fresho app: product listing with sorting and filters", size: [720, 1558], phone: true, caption: "Product listing" },
        { src: "/images/projects/fresho-screen-09-product-details.webp", alt: "Fresho app: product details with pack sizes", size: [720, 1558], phone: true, caption: "Product details" },
        { src: "/images/projects/fresho-screen-10-search.webp", alt: "Fresho app: search results", size: [720, 1558], phone: true, caption: "Search" },
        { src: "/images/projects/fresho-screen-11-cart.webp", alt: "Fresho app: cart with an applied coupon", size: [720, 1558], phone: true, caption: "Cart" },
        { src: "/images/projects/fresho-screen-12-checkout.webp", alt: "Fresho app: Cash on Delivery checkout", size: [720, 1558], phone: true, caption: "Checkout" },
        { src: "/images/projects/fresho-screen-13-order-placed.webp", alt: "Fresho app: order confirmation", size: [720, 1558], phone: true, caption: "Order placed" },
        { src: "/images/projects/fresho-screen-14-live-tracking.webp", alt: "Fresho app: live order tracking on a map", size: [720, 1558], phone: true, caption: "Live tracking" },
        { src: "/images/projects/fresho-screen-15-my-orders.webp", alt: "Fresho app: current and past orders", size: [720, 1558], phone: true, caption: "My orders" },
        { src: "/images/projects/fresho-screen-16-order-details.webp", alt: "Fresho app: order timeline", size: [720, 1558], phone: true, caption: "Order details" },
        { src: "/images/projects/fresho-screen-17-offers.webp", alt: "Fresho app: offers and coupons", size: [720, 1558], phone: true, caption: "Offers & coupons" },
        { src: "/images/projects/fresho-screen-18-stores.webp", alt: "Fresho app: shops near you", size: [720, 1558], phone: true, caption: "Stores near you" },
        { src: "/images/projects/fresho-screen-19-profile.webp", alt: "Fresho app: profile", size: [720, 1558], phone: true, caption: "Profile" },
      ],
    },
    links: [],
  },
  {
    id: "luve",
    kind: "ecommerce",
    title: "Luvé Fashion E-commerce Store",
    category: "Fashion & accessories store · live demo",
    summary:
      "A fashion store with separate women's and men's shops, a searchable catalogue, wishlist, bag and checkout, plus a virtual Fit Builder where shoppers style a whole outfit on a model before buying.",
    role: "Independent Software Developer",
    context: "Personal project",
    responsibilities: [
      "Built the whole store on my own, from catalogue to checkout.",
      "Built the Fit Builder: layer clothes and accessories on a model, switch skin tones, save looks and add the outfit to the bag.",
      "Implemented search, category filters, product pages, wishlist and bag.",
      "Built the five-question style quizzes and curated outfits.",
      "Integrated payment-gateway checkout and deployed the store on Vercel.",
    ],
    stack: ["React", "Vite", "Razorpay", "Vercel"],
    features: [
      "Fit Builder virtual styling room with five skin tones",
      "Separate women's and men's stores",
      "Catalogue with search and category filters",
      "Wishlist, bag, Buy Now and checkout",
      "Style quizzes and one-tap curated outfits",
      "\"Ask Aria\" styling assistant",
    ],
    status: "Live",
    media: {
      type: "browser",
      images: allShots(
        [
          { src: "/images/projects/luve-home.webp", alt: "Luvé women's store home page" },
          { src: "/images/projects/luve-fit-builder.webp", alt: "Luvé Fit Builder virtual styling room" },
          { src: "/images/projects/luve-catalog.webp", alt: "Luvé catalogue with search and category filters" },
          { src: "/images/projects/luve-outfits.webp", alt: "Luvé curated outfits with add look to bag" },
        ],
        ["fashion-ecommerce-store"],
        "Luvé"
      ),
    },
    links: [
      { label: "Live demo", href: "https://luve-lilac.vercel.app/", kind: "live" },
      { label: "View case study", href: "/projects/fashion-ecommerce-store", kind: "case-study" },
    ],
  },
];
