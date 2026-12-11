import "server-only";

import { isEmailConfigured } from "@/lib/email";
import { isSharedRateLimitConfigured } from "@/lib/rate-limit";

/* =========================================
   CONTACT SUBMISSION READINESS
   Live submission needs email delivery and, in
   production, the shared rate-limit store, so the
   form can never go live unprotected. Until then
   the form offers to send through the visitor's
   email app instead.
========================================= */

export function isContactSubmissionReady(): boolean {
  if (!isEmailConfigured()) {
    return false;
  }

  return (
    isSharedRateLimitConfigured() ||
    process.env.NODE_ENV !== "production"
  );
}
