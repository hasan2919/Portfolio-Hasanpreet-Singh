import type { Metadata } from "next";

import { ProjectShowcase } from "@/components/projects/showcase/ProjectShowcase";
import { PageHeader } from "@/components/layout/PageHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import { navigationCTA } from "@/data/navigation";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Projects: Full-Stack Web & Mobile",
  description:
    "Full-stack projects by Hasanpreet Singh: PTE and IELTS preparation platforms (React, Next.js, Node.js, React Native, AWS), FuelEx, an offline-first petrol pump management system, and IELTS and PTE Android and iOS apps, and the Luvé fashion e-commerce store.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects & Case Studies"
        highlight="Case Studies"
        description="Production platforms built at Cybrik Solutions and independent products: web applications, Android and iOS apps, and full-stack systems. Each project shows my role, the stack and the key features; open a case study for the full story."
      />

      <ProjectShowcase showHeading={false} />

      <CallToAction
        eyebrow="Hiring?"
        heading="Looking for a full-stack engineer?"
        description="I'm available to join immediately for Software Development Engineer and Full-Stack roles."
        primary={navigationCTA.hireMe}
        secondary={navigationCTA.viewResume}
      />
    </>
  );
}
