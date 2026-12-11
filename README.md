# Hasanpreet Singh — Portfolio Website

Personal portfolio of Hasanpreet Singh, Full-Stack Software Development Engineer.
Built with Next.js (App Router), TypeScript and Tailwind CSS, with light and dark themes.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, `src/` directory, Turbopack)
- React 19, TypeScript (strict mode)
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- `motion` for animations (respects `prefers-reduced-motion`)
- `next-themes`, `lucide-react`, `zod`, `resend`, `clsx`, `tailwind-merge`

## Requirements

- Node.js 20.9 or later
- npm

## Local development

```bash
npm install
cp .env.example .env.local   # then edit the values (see below)
npm run dev
```

Open <http://localhost:3000>. If that port is in use, Next.js picks the next free port
and prints it in the terminal.

## Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the development server             |
| `npm run build`     | Create a production build                |
| `npm run start`     | Run the production build                 |
| `npm run lint`      | Lint the project with ESLint             |
| `npm run typecheck` | Type-check the project (`tsc --noEmit`)  |
| `npm test`          | Playwright end-to-end tests against the production build (run `npm run build` first) |
| `npm run check`     | Typecheck, lint, build and all browser tests |

The tests drive the installed Google Chrome (`channel: "chrome"`) at desktop, tablet
and mobile sizes. They cover every route (status, single `h1`, no console errors, no
horizontal overflow), the no-JavaScript and reduced-motion layouts, the contact form
fallback, API rate limiting and spam checks, SEO metadata, security headers and the
GitHub links. Screenshots for manual review are written to `test-results/screens/`.

## Pages

| Route              | Content                                                             |
| ------------------ | ------------------------------------------------------------------- |
| `/`                | 3D desk intro and project reel, statement, case studies, what I bring to a team, journey, contact |
| `/about`           | Story, career objectives, expertise, skills, education, principles, learning interests |
| `/experience`      | Work history timeline, contributions by area, highlights            |
| `/projects`        | All projects with category filtering                                |
| `/projects/[slug]` | Project details (statically generated, unknown slugs return 404)    |
| `/contact`         | Contact details and form (`?type=job|collaboration|other` preselects the enquiry type; job is the default) |
| `/resume`          | Print-friendly HTML resume (use the browser print dialog to save as PDF) |

## Editing content

All content lives in `src/data/` and `src/config/site.ts`. Components never hard-code
personal facts, so updating these files updates every page.

| What                         | Where                                    |
| ---------------------------- | ---------------------------------------- |
| Name, summary, stats, socials | `src/data/personal.ts`                  |
| Skills                       | `src/data/skills.ts`                     |
| Experience                   | `src/data/experience.ts`                 |
| Education                    | `src/data/education.ts`                  |
| Projects                     | `src/data/projects.ts`                   |
| What I bring to a team, principles | `src/data/services.ts`        |
| Certifications               | `src/data/certifications.ts`             |
| Feature flags, resume        | `src/config/site.ts`                     |

Unconfirmed values are hidden automatically: empty strings and values such as
"To be confirmed" are never rendered (dates, location, employment type, university, grade).

### Adding personal assets

- **Resume PDF:** add `public/resume/resume.pdf` and rebuild. The Download button on
  `/resume` appears automatically when the file exists (checked at build time in
  `src/lib/resume.ts`); the HTML resume works without it.
- **Project screenshots:** add images under `public/images/projects/` and list their
  paths in the project's `images` (and optional `thumbnail`) in `src/data/projects.ts`.
- **Social links:** GitHub is set in `githubProfile` (`src/data/personal.ts`) and shown
  in the header, mobile menu, footer, contact page, resume and home contact section.
  Add LinkedIn to `socialLinks` once the URL is confirmed.
- **Unpublished assets:** `private-assets/` is outside `public/` and never served. Keep
  files there until they are cleared for publishing.
- **Certifications:** add real entries to `src/data/certifications.ts`. The section is
  hidden while the list is empty.

## Environment variables

Copy `.env.example` to `.env.local`. Never commit `.env.local`.

| Variable               | Description                                                                 |
| ---------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Public HTTPS URL of the deployed site, e.g. `https://your-domain.com`       |
| `RESEND_API_KEY`       | [Resend](https://resend.com) API key for contact emails                     |
| `CONTACT_FROM_EMAIL`   | Verified sender address in Resend, e.g. `Portfolio <contact@your-domain.com>` |
| `CONTACT_TO_EMAIL`     | Inbox that receives contact enquiries                                       |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL for shared contact-form rate limiting (required in production) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token                                                  |

### Production URL, SEO and indexing

`NEXT_PUBLIC_SITE_URL` controls search engine behaviour:

- **Not set, or a local / test URL:** pages are served with `noindex`, `robots.txt`
  disallows crawling, the sitemap is empty and no canonical URLs are emitted. This
  prevents `localhost` from ever being published as the site address.
- **A real `https://` URL:** indexing is enabled, canonical URLs and `metadataBase` are
  set, and `sitemap.xml` lists every page and project.

Set it in your hosting provider's environment settings **before** the production build.

## Contact form

The form validates every field on the client and the server (shared Zod schemas in
`src/lib/validation.ts`) and preserves input when submission fails.

**Live submission turns on automatically** when `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`
and `CONTACT_TO_EMAIL` are set and, in production, the Upstash variables are set too (so
the form can never go live without shared rate limiting). Until then, the form validates
the message and opens it in the visitor's email app (a prefilled `mailto:` link), and the
API returns `503`. It never claims a message was sent.

`POST /api/contact` applies, in order: rate limiting, origin check, `application/json`
content type, a 16 KB body limit, JSON parsing, a honeypot field, a minimum fill time,
strict server-side validation, the readiness check (email + shared rate limit) and finally `sendContactEmail`. Request
data is never logged.

### Enabling live email delivery

1. Create a Resend account, verify your sending domain and create an API key.
2. Set `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` in the hosting
   environment (not in source control).
3. Create a free [Upstash](https://upstash.com) Redis database and set
   `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Redeploy and send a test message.

> **Rate limiting:** `src/lib/rate-limit.ts` allows 5 submissions per client per 10
> minutes. With the Upstash variables set, counters live in Redis (one `INCR` /
> `PEXPIRE NX` / `PTTL` pipeline per request), so every serverless instance shares them.
> Keys are SHA-256 hashes; raw IPs are never stored. Without Upstash (local development)
> an in-memory limiter is used. The client IP is read from `x-forwarded-for`, which is
> trustworthy behind Vercel, Netlify and similar proxies that set it.

## Deployment

The site is static except `/contact` (reads the `?type=` query) and `/api/contact`.

**Vercel (recommended)**

1. Push the project to a Git repository and import it in Vercel.
2. Add the environment variables above (at minimum `NEXT_PUBLIC_SITE_URL`).
3. Deploy. Vercel runs `npm run build` automatically.

**Any Node.js host**

```bash
npm ci
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
npm run start   # serves on port 3000 by default; use -p to change
```

Before going live: set the production URL, add the personal assets listed above, review
the content in `src/data/`, and run `npm run check` (typecheck, lint, build, browser tests).

Security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`,
`Permissions-Policy`) and AVIF/WebP image formats are configured in `next.config.ts`.

## Design

- **Homepage** (`src/components/home/ScrollHome.tsx`):
  1. A pinned opening sequence (`HomeStage.tsx`): the name masthead above a voxel desk
     rendered with three.js (`src/components/voxel/`). On scroll, the terminal on the
     monitor types, the camera pushes into the screen, and the screen plays a reel of
     the projects.
  2. A pixel statement (`PixelStatement.tsx`), then case studies, what I bring to a team,
     the journey (experience and education) and a contact call to action.
  3. With reduced motion nothing is pinned, and the screen is a normal panel below the
     scene.
- **Theme:** light by default, with dark and system options. Colour tokens live in
  `src/app/globals.css`.
- **Motion** (disabled or reduced for `prefers-reduced-motion`): the hero name flips in
  letter by letter (`HeroMotion.tsx`), and cards tilt toward the cursor with a moving
  glare (`Tilt3D.tsx`, mouse and trackpad only).

### Cursor and scrolling

- **Custom cursor** (`src/components/ui/CustomCursor.tsx`): a precise dot plus a
  trailing liquid-glass ring that grows and shows an arrow over links and buttons. It is
  enabled only for mouse / trackpad users (`hover: hover` and `pointer: fine`), text
  fields keep the native text cursor, and the ring stops trailing for reduced-motion
  users. The liquid refraction uses an SVG backdrop filter in Chromium browsers; other
  browsers show a frosted ring.
- **Smooth scrolling** (`src/providers/SmoothScroll.tsx`) uses
  [Lenis](https://github.com/darkroomengineering/lenis). It is turned off for
  `prefers-reduced-motion`, touch devices keep native scrolling, anchor links are
  animated with a navbar offset, and new pages start at the top. Add
  `data-lenis-prevent` to any element that needs its own scrolling (the mobile menu
  already has it).

## Accessibility and quality

- Skip link, semantic landmarks and one `h1` per page
- Visible focus states and full keyboard support (mobile menu traps focus, closes on
  Escape and restores focus; theme selector is an arrow-key radio group)
- Animations respect `prefers-reduced-motion`. Without JavaScript every page renders its
  full content, and the homepage uses the same static layout as reduced motion (the
  `static-layout` and `no-js` variants in `globals.css`)
- Print stylesheet produces a clean, light-themed A4 resume in either theme

## Project structure

```
src/
├── app/            # Routes, metadata, sitemap, robots, icon, OG image, API route
├── components/
│   ├── animations/ # FadeIn, ScrollReveal, Tilt3D
│   ├── bento/      # LocalTime clock, CopyEmail button
│   ├── forms/      # ContactForm
│   ├── home/       # Homepage: HomeStage, ScrollHome, PixelStatement, project showcase
│   ├── layout/     # Navbar, MobileMenu, Footer, Logo, PageHeader
│   ├── projects/   # ProjectCard, ProjectFilter, ProjectGallery
│   ├── sections/   # Sections used by inner pages, shared CTA banner
│   ├── ui/         # Button, Badge, Input, Textarea, SectionHeading, ThemeToggle, Icon, PrintButton, CustomCursor
│   └── voxel/      # three.js voxel desk scene and scroll phases
├── config/         # Site, SEO, feature flags
├── data/           # Portfolio content
├── hooks/          # useMediaQuery, useScroll
├── lib/            # Utilities, validation, email, metadata, rate limiting
├── providers/      # Theme and motion providers
└── types/          # Shared TypeScript types
public/             # Static assets (images, resume, icons)
e2e/                # Playwright browser tests (playwright.config.ts)
private-assets/     # Unpublished files, never served
```
