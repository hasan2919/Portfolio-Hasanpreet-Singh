import type { Metadata } from "next";

import { ScrollHome } from "@/components/home/ScrollHome";
import { Certifications } from "@/components/sections/Certifications";
import { PersonStructuredData } from "@/components/seo/PersonStructuredData";
import { seoConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  description: seoConfig.description,
  path: "/",
});

export default function Home() {
  return (
    <>
      <PersonStructuredData />
      <ScrollHome />
      {/* Hidden automatically while no certificates exist. */}
      <Certifications />
    </>
  );
}
