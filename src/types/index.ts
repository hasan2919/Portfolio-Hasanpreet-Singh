/* =========================================
   PORTFOLIO WEBSITE - GLOBAL TYPES
========================================= */

// Personal information
export interface PersonalInfo {
  name: string;
  title: string;
  tagline: string;
  summary: string;
  location: string;
  email: string;
  phone?: string;
  profileImage: string;
  resumeUrl: string;
  yearsOfExperience: string;
  availability: string;
  openToWork: boolean;
  roles: string[];
}

// Social media links
export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

// Technical skills
export interface Skill {
  name: string;
  icon?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: string;
  skills: Skill[];
}

// Professional experience
export interface Experience {
  id: string;
  company: string;
  role: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  companyLogo?: string;
  companyUrl?: string;
}

// Education
export interface Education {
  id: string;
  institution: string;
  university?: string;
  degree: string;
  specialization: string;
  startDate: string;
  endDate: string;
  location: string;
  description?: string;
  grade?: string;
}

// Project categories
export type ProjectCategory =
  | "Full Stack"
  | "Frontend"
  | "Backend"
  | "Mobile App"
  | "CRM"
  | "E-Commerce"
  | "AI & Data Science";

// Project status
export type ProjectStatus =
  | "Completed"
  | "In Development"
  | "Live"
  | "Maintained";

// Where a project was built
export type ProjectOrigin =
  | "Company project"
  | "Personal project";

// A bullet with a bold label, e.g. "Test engine: ..."
export interface ProjectPoint {
  label: string;
  detail: string;
}

// A numbered step-by-step view of how the system works
export interface ProjectFlow {
  title: string;
  caption?: string;
  steps: ProjectPoint[];
}

// Project information
export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  longDescription: string;
  category: ProjectCategory[];
  status: ProjectStatus;
  thumbnail?: string;
  images: string[];
  technologies: string[];
  features: string[];
  origin?: ProjectOrigin;
  // "What I built": 3 to 6 bold-labelled bullets
  highlights?: ProjectPoint[];
  // Security and reliability measures
  safeguards?: ProjectPoint[];
  // Numbered system flow, from input to result
  flow?: ProjectFlow;
  // Honest disclaimer shown under the overview
  note?: string;
  challenges?: string[];
  solutions?: string[];
  achievements?: string[];
  role: string;
  duration?: string;
  githubUrl?: string;
  liveUrl?: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  featured: boolean;
  year?: string;
}

// Capabilities ("What I do")
export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
  technologies?: string[];
}

// Certifications
export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  image?: string;
  skills?: string[];
}

// Navigation menu
export interface NavItem {
  label: string;
  href: string;
}

// Contact form
export type EnquiryType =
  | "Job Opportunity"
  | "Collaboration"
  | "Other";

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
}

// API response
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

// Portfolio statistics
export interface PortfolioStat {
  id: string;
  label: string;
  value: string;
  icon: string;
}

// SEO configuration
export interface SEOConfig {
  title: string;
  description: string;
  keywords: string[];
  siteUrl: string;
  ogImage?: string;
}

// Website configuration
export interface SiteConfig {
  name: string;
  description: string;
  url: string;
  author: string;
  email: string;
  socialLinks: SocialLink[];
  navigation: NavItem[];
}

// Theme
export type ThemeMode = "light" | "dark" | "system";
