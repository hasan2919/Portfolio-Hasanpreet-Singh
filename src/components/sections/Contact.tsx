import {
  BriefcaseBusiness,
  Handshake,
} from "lucide-react";

import { contactConfig } from "@/config/site";

/* =========================================
   ENQUIRY OPTIONS
========================================= */

export const enquiryOptions = [
  {
    id: "job",
    title: "Job opportunities",
    description:
      "Full-time Software Development Engineer, Full-Stack, React, Node.js or React Native roles. Available to join immediately.",
    href: "/contact?type=job",
    Icon: BriefcaseBusiness,
    enabled: contactConfig.acceptJobEnquiries,
  },
  {
    id: "collaboration",
    title: "Collaborations",
    description:
      "Open to collaborating on meaningful products, technical ideas and engineering initiatives.",
    href: "/contact?type=collaboration",
    Icon: Handshake,
    enabled: contactConfig.acceptCollaborations,
  },
].filter((option) => option.enabled);
