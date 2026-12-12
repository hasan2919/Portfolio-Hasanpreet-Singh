import { hasProductionSiteUrl, siteConfig } from "@/config/site";
import { academicStatus } from "@/data/education";
import { githubProfile, personalInfo } from "@/data/personal";
import { primarySkills } from "@/data/skills";

/* =========================================
   STRUCTURED DATA (JSON-LD)
   Person and WebSite schema for search engines,
   built only from confirmed data. URLs are added
   only with a real production URL.
========================================= */

export function PersonStructuredData() {
  const isProduction = hasProductionSiteUrl();
  const url = isProduction ? siteConfig.url : undefined;

  const person = {
    "@type": "Person",
    "@id": url ? `${url}/#person` : undefined,
    name: personalInfo.name,
    jobTitle: personalInfo.title,
    description: siteConfig.description,
    url,
    image: url ? `${url}${personalInfo.profileImage}` : undefined,
    email: `mailto:${personalInfo.email}`,
    sameAs: [githubProfile.url],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ludhiana",
      addressRegion: "Punjab",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: academicStatus.institution,
    },
    knowsAbout: primarySkills,
  };

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        name: `${personalInfo.name} Portfolio`,
        url,
        author: url ? { "@id": `${url}/#person` } : { name: personalInfo.name },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Escape "<" so the JSON can never close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
