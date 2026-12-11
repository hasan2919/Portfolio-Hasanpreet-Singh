import type { CSSProperties, ReactNode } from "react";

import { experiences } from "@/data/experience";
import { personalInfo } from "@/data/personal";
import { primarySkills } from "@/data/skills";
import { TERMINAL_PROMPT } from "@/components/voxel/terminalScript";

/* =========================================
   CRT SESSION
   What plays on the monitor after the help
   screen: three terminal "chapters" that show how
   I work rather than screenshots.

   01 whoami   — who I am, from src/data
   02 trace    — one request through the system I
                 built (the documented PTE / IELTS flow)
   03 deploy   — the production deploy pipeline

   HomeStage sets --p (0 → 1) on each chapter while
   it is on screen; lines, bars and packets reveal
   against that value (see .crt-* in globals.css).
   Without scroll animation --p stays 1, so
   everything is shown.
========================================= */

const at = (value: number) => ({ "--at": value }) as CSSProperties;
const span = (from: number, length: number) => ({ "--from": from, "--len": length }) as CSSProperties;

function Command({ children, start = 0 }: { children: ReactNode; start?: number }) {
  return (
    <p className="crt-type" style={at(start)}>
      <span className="text-[#ffa15c]">{TERMINAL_PROMPT}</span> {children}
    </p>
  );
}

function Chapter({ children }: { children: ReactNode }) {
  return (
    <li className="crt-chapter absolute inset-0 will-change-[opacity,transform] static-layout:relative static-layout:inset-auto">
      <div className="flex h-full flex-col gap-[0.5em] px-[6%] pt-[max(15%,8.5rem)] pb-[6%] text-[clamp(0.95rem,0.55rem+1.25vw,1.85rem)] leading-[1.18] static-layout:px-[var(--container-padding)] static-layout:py-8">
        {children}
      </div>
    </li>
  );
}

/* ---------- 01 whoami ---------- */

function Whoami() {
  const job = experiences[0];
  const rows: [string, string][] = [
    ["role", personalInfo.title],
    ...(job ? ([["company", job.company]] as [string, string][]) : []),
    ["exp", personalInfo.yearsOfExperience],
    ["ships", "web · android · ios"],
    ["base", personalInfo.location],
  ];

  return (
    <Chapter>
      <Command>whoami</Command>
      <div className="grid flex-1 content-start items-start gap-[1.2em] lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-[0.25em]">
          <p className="crt-line text-[2.6em] leading-[0.95] text-foreground uppercase" style={at(0.12)}>
            {personalInfo.name}
          </p>
          <dl className="mt-[0.4em] grid grid-cols-[6.5em_1fr] gap-x-[0.6em] gap-y-[0.15em]">
            {rows.map(([label, value], index) => (
              <div key={label} className="contents">
                <dt className="crt-line text-muted" style={at(0.22 + index * 0.07)}>
                  {label}
                </dt>
                <dd className="crt-line" style={at(0.22 + index * 0.07)}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="crt-line mt-[0.5em] flex items-center gap-[0.5em]" style={at(0.62)}>
            <span aria-hidden="true" className="inline-block size-[0.55em] rounded-full bg-[#7cf0a8] motion-safe:animate-pulse" />
            {personalInfo.availability.toLowerCase()}
          </p>
        </div>

        <div className="flex flex-col gap-[0.4em]">
          <p className="crt-line text-muted" style={at(0.3)}>
            core stack · {primarySkills.length}
          </p>
          <ul className="flex flex-wrap gap-[0.35em]">
            {primarySkills.map((skill, index) => (
              <li
                key={skill}
                className="crt-line border-2 border-current/40 px-[0.4em] leading-[1.1]"
                style={at(0.34 + index * 0.025)}
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Chapter>
  );
}

/* ---------- 02 trace ---------- */

const NODES = [
  { name: "client", detail: "next.js · react native" },
  { name: "api", detail: "express · jwt" },
  { name: "ai", detail: "scoring service" },
  { name: "db", detail: "mongodb" },
];

const TRACE_LOG: [string, string][] = [
  ["POST /attempts", "jwt verified"],
  ["validate", "payload ok"],
  ["ai-score", "score + feedback"],
  ["save attempt", "mongodb"],
  ["200", "dashboard updated"],
];

function Trace() {
  return (
    <Chapter>
      <Command>trace submit-answer</Command>
      <p className="crt-line text-muted" style={at(0.08)}>
        one student answer through the IELTS / PTE platform
      </p>

      <div className="mt-[0.8em] flex items-stretch">
        {NODES.map((node, index) => (
          <div key={node.name} className="contents">
            <div
              className="crt-node crt-line flex min-w-0 flex-1 flex-col items-center justify-center border-2 border-current/60 px-[0.3em] py-[0.5em] text-center"
              style={{ ...at(0.12 + index * 0.08), ...span(0.18 + index * 0.16, 0.16) }}
            >
              <span className="text-[1.25em] uppercase">{node.name}</span>
              <span className="text-[0.8em] text-muted">{node.detail}</span>
            </div>
            {index < NODES.length - 1 ? (
              <div className="crt-line crt-wire relative w-[8%] shrink-0 self-center" style={{ ...at(0.12 + index * 0.08), ...span(0.18 + index * 0.16, 0.16) }}>
                <span className="crt-packet" />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <ol className="mt-[0.9em] flex flex-col gap-[0.12em]">
        {TRACE_LOG.map(([event, result], index) => (
          <li
            key={event}
            className="crt-line grid grid-cols-[1.4em_9em_1fr] gap-x-[0.5em]"
            style={at(0.22 + index * 0.09)}
          >
            <span className="text-[#7cf0a8]">✓</span>
            <span>{event}</span>
            <span className="text-muted">{result}</span>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

/* ---------- 03 deploy ---------- */

const PIPELINE = [
  "install dependencies",
  "lint + typecheck",
  "run tests",
  "build",
  "ship → aws",
  "pm2 reload · nginx",
];

function Deploy() {
  return (
    <Chapter>
      <Command>./deploy --production</Command>
      <ol className="mt-[0.5em] flex flex-col gap-[0.28em]">
        {PIPELINE.map((step, index) => {
          const from = 0.06 + index * 0.08;
          return (
            <li
              key={step}
              className="crt-line grid grid-cols-[2.4em_10em_1fr_2em] items-center gap-x-[0.6em]"
              style={{ ...at(from - 0.02), ...span(from, 0.08) }}
            >
              <span className="text-muted">[{index + 1}/{PIPELINE.length}]</span>
              <span>{step}</span>
              <span className="crt-bar h-[0.7em] min-h-2.5 border-2 border-current/50">
                <span />
              </span>
              <span className="crt-done text-[#7cf0a8]">ok</span>
            </li>
          );
        })}
      </ol>

      <div className="crt-line mt-[1.5em] flex flex-wrap items-end lg:mt-auto justify-between gap-[0.5em]" style={at(0.58)}>
        <p className="flex items-center gap-[0.35em] text-[3em] leading-none text-[#7cf0a8]">
          <span aria-hidden="true" className="inline-block size-[0.4em] rounded-full bg-current motion-safe:animate-pulse" />
          LIVE
        </p>
        <p className="text-muted">aws · nginx · pm2 — production</p>
      </div>
    </Chapter>
  );
}

export const CRT_CHAPTERS = 3;

export function CrtSession() {
  return (
    <ol data-reel-track="" className="relative h-full static-layout:flex static-layout:h-auto static-layout:flex-col">
      <Whoami />
      <Trace />
      <Deploy />
    </ol>
  );
}
