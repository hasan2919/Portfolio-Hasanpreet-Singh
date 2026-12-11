import type { Metadata } from "next";

import { ProjectShowcase3D } from "@/components/home/showcase/ProjectShowcase3D";
import { PageHeader } from "@/components/layout/PageHeader";
import { CallToAction } from "@/components/sections/CallToAction";
import { projects } from "@/data/projects";
import { navigationCTA } from "@/data/navigation";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Projects: Full-Stack Web & Mobile",
  description:
    "Full-stack projects by Hasanpreet Singh: PTE and IELTS preparation platforms (React, Next.js, Node.js, React Native, AWS), FuelEx, an offline-first petrol pump management system, and a fashion e-commerce store.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects & Case Studies"
        highlight="Case Studies"
        description="Production platforms built at Cybrik Solutions and independent software projects. Scroll through each project and open it for its features, challenges and solutions."
      />

      {projects.length > 0 ? <ProjectShowcase3D projects={projects} viewAll={null} /> : null}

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
