import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono, Instrument_Serif, Unbounded, VT323 } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  hasProductionSiteUrl,
  metadataConfig,
  seoConfig,
  siteConfig,
} from "@/config/site";
import { AppProviders } from "@/providers/AppProviders";

import "lenis/dist/lenis.css";
import "./globals.css";

/* =========================================
   TYPOGRAPHY
========================================= */

// Body copy.
const sans = Geist({
  subsets: ["latin"],
  variable: "--font-brand-sans",
  display: "swap",
});

// Headlines: Archivo (normal width only; the width axis was unused
// and tripled the file size).
const display = Archivo({
  subsets: ["latin"],
  variable: "--font-brand-display",
  display: "swap",
});

// Homepage name wordmark (Unbounded ExtraBold: wide, futuristic display face).
const wordmark = Unbounded({
  subsets: ["latin"],
  weight: "800",
  variable: "--font-brand-wordmark",
  display: "swap",
});

// Editorial statements (thin condensed serif).
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-brand-serif",
  display: "swap",
  // Below the fold only: don't compete with first-screen fonts.
  preload: false,
});

// Labels, data and code.
// Pixel / CRT terminal type (homepage monitor and pixel statement).
const pixel = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brand-pixel",
  display: "swap",
  preload: false,
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-brand-mono",
  display: "swap",
  preload: false,
});

/* =========================================
   METADATA
   metadataBase, canonical URLs and indexing are
   only enabled with a real production URL.
========================================= */

const isProduction = hasProductionSiteUrl();

export const metadata: Metadata = {
  metadataBase: isProduction ? new URL(siteConfig.url) : undefined,
  title: {
    default: metadataConfig.defaultTitle,
    template: metadataConfig.titleTemplate,
  },
  description: metadataConfig.description,
  applicationName: metadataConfig.applicationName,
  keywords: seoConfig.keywords,
  authors: [{ name: siteConfig.author }],
  creator: metadataConfig.creator,
  publisher: metadataConfig.publisher,
  robots: isProduction
    ? { index: true, follow: true }
    : { index: false, follow: false },
  openGraph: {
    type: metadataConfig.openGraphType,
    locale: metadataConfig.locale,
    siteName: metadataConfig.applicationName,
    title: metadataConfig.defaultTitle,
    description: metadataConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: metadataConfig.defaultTitle,
    description: metadataConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

/* =========================================
   ROOT LAYOUT
========================================= */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // next-themes sets the theme class before hydration,
    // so the <html> attributes intentionally differ.
    <html
      lang={metadataConfig.language}
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${serif.variable} ${mono.variable} ${pixel.variable} ${wordmark.variable} h-full antialiased no-js`}
    >
      <head>
        {/* Runs before first paint: the page has JavaScript. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.remove("no-js")`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        {/* Target of "Back to top" (the sticky header cannot be). */}
        <div id="top" aria-hidden="true" />
        <noscript>
          {/* Keep animated content visible without JavaScript. */}
          <style>{`[data-animate]{opacity:1!important;transform:none!important;visibility:visible!important}`}</style>
        </noscript>

        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <AppProviders>
          <Navbar />
          {/* overflow-x: clip (not hidden) keeps sticky sections working while
              3D reveal transforms cannot widen the page on small screens. */}
          <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col overflow-x-clip outline-none">
            {/* Route changes animate with a page wipe (see globals.css). */}
            <ViewTransition default="page-transition">
              <div className="flex flex-1 flex-col">{children}</div>
            </ViewTransition>
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
