import "server-only";

import { existsSync } from "node:fs";
import path from "node:path";

import { resumeConfig } from "@/config/site";

/* =========================================
   RESUME FILE
   The download button appears automatically
   once public/resume/resume.pdf exists. The
   check runs at build time (static pages), so
   rebuild after adding or replacing the file.
========================================= */

export function isResumeFileAvailable(): boolean {
  const url = resumeConfig.fileUrl.trim();

  if (!url.startsWith("/") || url.includes("..")) {
    return false;
  }

  return existsSync(path.join(process.cwd(), "public", url));
}
