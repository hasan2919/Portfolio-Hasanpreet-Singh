import type { Metadata } from "next";
import { Download, Mail, MapPin } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { PrintButton } from "@/components/ui/PrintButton";
import { contactConfig, resumeConfig } from "@/config/site";
import { academicStatus, education } from "@/data/education";
import { experiences } from "@/data/experience";
import { githubProfile, personalInfo } from "@/data/personal";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { createPageMetadata, isConfirmedValue } from "@/lib/metadata";
import { isResumeFileAvailable } from "@/lib/resume";
import { formatDateRange } from "@/lib/utils";

export const metadata: Metadata = createPageMetadata({
  title: "Resume: Software Development Engineer",
  description:
    "Resume of Hasanpreet Singh, Full-Stack Software Development Engineer: summary, technical skills, experience at Cybrik Solutions, projects and education.",
  path: "/resume",
});

const resumeSkillGroups = [
  "languages",
  "frontend",
  "backend",
  "mobile",
  "database",
  "cloud-devops",
  "tools",
];

function ResumeSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="resume-section break-inside-avoid-page">
      <h2
        id={id}
        className="mb-4 flex items-center gap-3 border-b border-border pb-2 text-sm font-bold tracking-[0.16em] text-primary-hover uppercase print:text-[#121317]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function ResumePage() {
  const showDownload = isResumeFileAvailable();

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          eyebrow="Resume"
          title="Resume"
          description="My resume on one page. Use the print button or your browser's print dialog to save it as a PDF."
        >
          <PrintButton />
          {showDownload ? (
            <ButtonLink
              href={resumeConfig.fileUrl}
              variant="outline"
              download={resumeConfig.fileName}
              leftIcon={<Download />}
            >
              {resumeConfig.downloadLabel}
            </ButtonLink>
          ) : null}
        </PageHeader>
      </div>

      <div className="portfolio-container py-10 md:py-16 print:p-0">
        <article
          aria-label={`Resume of ${personalInfo.name}`}
          className="resume-sheet mx-auto max-w-4xl rounded-panel border border-border bg-surface p-6 shadow-elevated sm:p-10 lg:p-14 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
        >
          {/* Header */}
          <header className="flex flex-col gap-5 border-b-2 border-foreground/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-bold tracking-tight">
                {personalInfo.name}
              </p>
              <p className="mt-1 text-lg font-semibold text-primary-hover print:text-[#121317]">
                {personalInfo.title}
              </p>
            </div>
            <ul className="flex flex-col gap-1.5 text-sm sm:items-end">
              <li className="flex items-center gap-2">
                <Mail aria-hidden="true" className="size-4 text-muted" />
                <a href={`mailto:${contactConfig.email}`} className="break-all hover:underline">
                  {contactConfig.email}
                </a>
              </li>
              {personalInfo.phone ? (
                <li>{personalInfo.phone}</li>
              ) : null}
              <li className="flex items-center gap-2">
                <GitHubIcon className="size-4 text-muted" />
                <a href={githubProfile.url} className="hover:underline">
                  github.com/{githubProfile.username}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-4 text-muted" />
                {contactConfig.location}
              </li>
              <li className="font-medium text-success-text">{contactConfig.availability}</li>
            </ul>
          </header>

          <div className="mt-8 flex flex-col gap-8">
            <ResumeSection id="resume-summary" title="Professional summary">
              <p className="leading-relaxed">{personalInfo.summary}</p>
            </ResumeSection>

            <ResumeSection id="resume-skills" title="Technical skills">
              <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[180px_1fr]">
                {skillCategories
                  .filter((category) => resumeSkillGroups.includes(category.id))
                  .map((category) => (
                    <div key={category.id} className="contents">
                      <dt className="font-semibold">{category.title}</dt>
                      <dd className="mb-2 text-muted sm:mb-0 print:text-[#555863]">
                        {category.skills.map((skill) => skill.name).join(", ")}
                      </dd>
                    </div>
                  ))}
              </dl>
            </ResumeSection>

            <ResumeSection id="resume-experience" title="Professional experience">
              <div className="flex flex-col gap-6">
                {experiences.map((experience) => {
                  const dates = formatDateRange(
                    isConfirmedValue(experience.startDate) ? experience.startDate : undefined,
                    isConfirmedValue(experience.endDate) ? experience.endDate : undefined,
                    experience.current && isConfirmedValue(experience.startDate)
                  );

                  return (
                    <div key={experience.id}>
                      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                        <h3 className="text-base font-bold">
                          {experience.role} · {experience.company}
                        </h3>
                        {dates ? <p className="text-sm text-muted">{dates}</p> : null}
                      </div>
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-primary">
                        {experience.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-sm">
                        <span className="font-semibold">Technologies: </span>
                        <span className="text-muted print:text-[#555863]">
                          {experience.technologies.join(", ")}
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </ResumeSection>

            <ResumeSection id="resume-projects" title="Projects">
              <div className="flex flex-col gap-5">
                {projects.map((project) => (
                  <div key={project.id} className="break-inside-avoid">
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                      <h3 className="text-base font-bold">{project.title}</h3>
                      <p className="text-sm text-muted">
                        {project.role} · {project.status}
                      </p>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed">{project.description}</p>
                    {project.achievements?.length ? (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm marker:text-primary">
                        {project.achievements.slice(0, 3).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                    {project.technologies.length > 0 ? (
                      <p className="mt-2 text-sm">
                        <span className="font-semibold">Technologies: </span>
                        <span className="text-muted print:text-[#555863]">
                          {project.technologies.join(", ")}
                        </span>
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </ResumeSection>

            <ResumeSection id="resume-education" title="Education">
              {education.map((item) => (
                <div key={item.id} className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="text-base font-bold">
                      {item.degree}, {item.specialization}
                    </h3>
                    <p className="text-sm">
                      {item.institution}
                      {isConfirmedValue(item.university) ? `, ${item.university}` : ""}
                    </p>
                  </div>
                  <p className="text-sm text-muted">
                    {academicStatus.status}: {academicStatus.currentYear}
                  </p>
                </div>
              ))}
            </ResumeSection>
          </div>
        </article>
      </div>
    </>
  );
}
