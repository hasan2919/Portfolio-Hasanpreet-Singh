import "server-only";

import { Resend } from "resend";

import { validateContactForm } from "@/lib/validation";

import type { ContactFormData } from "@/types";

/* =========================================
   EMAIL TYPES
========================================= */

export type EmailFailureCode =
  | "NOT_CONFIGURED"
  | "INVALID_INPUT"
  | "SEND_FAILED";

export type EmailSendResult =
  | {
      success: true;
      messageId: string;
    }
  | {
      success: false;
      code: EmailFailureCode;
      message: string;
    };

export interface ContactEmailContent {
  subject: string;
  html: string;
  text: string;
}

interface EmailConfiguration {
  apiKey: string;
  from: string;
  to: string;
}

/* =========================================
   ENVIRONMENT CONFIGURATION
========================================= */

function isSafeHeader(value: string): boolean {
  return !/[\u0000-\u001F\u007F]/.test(value);
}

function getEmailConfiguration():
  EmailConfiguration | undefined {
  const apiKey =
    process.env.RESEND_API_KEY?.trim();

  const from =
    process.env.CONTACT_FROM_EMAIL?.trim();

  const to =
    process.env.CONTACT_TO_EMAIL?.trim();

  if (!apiKey || !from || !to) {
    return undefined;
  }

  if (!isSafeHeader(from) || !isSafeHeader(to)) {
    return undefined;
  }

  return {
    apiKey,
    from,
    to,
  };
}

export function isEmailConfigured(): boolean {
  return getEmailConfiguration() !== undefined;
}

/* =========================================
   HTML ESCAPING
========================================= */

export function escapeHtml(value: string): string {
  const replacements: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return value.replace(
    /[&<>"']/g,
    (character) => replacements[character]
  );
}

/* =========================================
   EMAIL SUBJECT
========================================= */

export function buildContactEmailSubject(
  data: ContactFormData
): string {
  const subject = data.subject
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim();

  return `[Portfolio] ${data.enquiryType}: ${subject}`;
}

/* =========================================
   HTML EMAIL TEMPLATE
========================================= */

export function buildContactEmailHtml(
  data: ContactFormData
): string {
  const name = escapeHtml(data.name);
  const email = escapeHtml(data.email);

  const phone = data.phone
    ? escapeHtml(data.phone)
    : "Not provided";

  const enquiryType = escapeHtml(data.enquiryType);
  const subject = escapeHtml(data.subject);

  const message = escapeHtml(data.message)
    .replace(/\r\n?|\n/g, "<br />");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0" />
  <title>New Portfolio Enquiry</title>
</head>

<body style="
  margin:0;
  padding:24px;
  background:#f1f5f9;
  font-family:Arial,sans-serif;
  color:#0f172a;
">

  <div style="
    max-width:640px;
    margin:0 auto;
    background:#ffffff;
    border:1px solid #e2e8f0;
    border-radius:12px;
    overflow:hidden;
  ">

    <div style="
      background:#0f172a;
      color:#ffffff;
      padding:28px;
    ">
      <p style="
        margin:0 0 8px;
        color:#93c5fd;
        font-size:12px;
        letter-spacing:2px;
      ">
        PORTFOLIO CONTACT
      </p>

      <h1 style="margin:0;font-size:24px;">
        New Portfolio Enquiry
      </h1>
    </div>

    <div style="padding:28px;">

      <p style="line-height:1.6;">
        A visitor has submitted an enquiry
        through your portfolio website.
      </p>

      <table style="
        width:100%;
        border-collapse:collapse;
        font-size:14px;
      ">

        <tr>
          <td style="padding:10px;color:#64748b;">
            Full name
          </td>
          <td style="padding:10px;">
            ${name}
          </td>
        </tr>

        <tr>
          <td style="padding:10px;color:#64748b;">
            Email
          </td>
          <td style="padding:10px;">
            ${email}
          </td>
        </tr>

        <tr>
          <td style="padding:10px;color:#64748b;">
            Phone
          </td>
          <td style="padding:10px;">
            ${phone}
          </td>
        </tr>

        <tr>
          <td style="padding:10px;color:#64748b;">
            Enquiry type
          </td>
          <td style="padding:10px;">
            ${enquiryType}
          </td>
        </tr>

        <tr>
          <td style="padding:10px;color:#64748b;">
            Subject
          </td>
          <td style="padding:10px;">
            ${subject}
          </td>
        </tr>

      </table>

      <h2 style="
        margin-top:28px;
        font-size:18px;
      ">
        Message
      </h2>

      <div style="
        background:#f8fafc;
        border:1px solid #e2e8f0;
        border-radius:8px;
        padding:18px;
        line-height:1.7;
        overflow-wrap:anywhere;
      ">
        ${message}
      </div>

      <p style="
        margin-top:24px;
        font-size:13px;
        color:#64748b;
      ">
        You can reply directly to this email
        to contact the sender.
      </p>

    </div>

    <div style="
      background:#f8fafc;
      border-top:1px solid #e2e8f0;
      padding:18px;
      text-align:center;
      font-size:12px;
      color:#64748b;
    ">
      Automated notification from your
      professional portfolio website.
    </div>

  </div>

</body>
</html>
  `.trim();
}

/* =========================================
   PLAIN TEXT EMAIL TEMPLATE
========================================= */

export function buildContactEmailText(
  data: ContactFormData
): string {
  return [
    "NEW PORTFOLIO ENQUIRY",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "Not provided"}`,
    `Enquiry type: ${data.enquiryType}`,
    `Subject: ${data.subject}`,
    "",
    "MESSAGE:",
    data.message,
    "",
    "Reply directly to contact the sender.",
    "",
    "Automated portfolio notification.",
  ].join("\n");
}

/* =========================================
   COMPLETE EMAIL CONTENT
========================================= */

export function buildContactEmail(
  data: ContactFormData
): ContactEmailContent {
  return {
    subject: buildContactEmailSubject(data),
    html: buildContactEmailHtml(data),
    text: buildContactEmailText(data),
  };
}

/* =========================================
   EMAIL DELIVERY
========================================= */

export async function sendContactEmail(
  input: unknown
): Promise<EmailSendResult> {
  const validation = validateContactForm(input);

  if (!validation.success) {
    return {
      success: false,
      code: "INVALID_INPUT",
      message: "Invalid contact form data.",
    };
  }

  const configuration = getEmailConfiguration();

  if (!configuration) {
    return {
      success: false,
      code: "NOT_CONFIGURED",
      message:
        "Email delivery is currently unavailable.",
    };
  }

  const data = validation.data;

  // Additional protection for email headers.
  if (
    !isSafeHeader(data.email) ||
    !isSafeHeader(data.subject)
  ) {
    return {
      success: false,
      code: "INVALID_INPUT",
      message: "Invalid contact form data.",
    };
  }

  try {
    const resend = new Resend(
      configuration.apiKey
    );

    const content = buildContactEmail(data);

    const result = await resend.emails.send({
      from: configuration.from,
      to: [configuration.to],
      replyTo: data.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (result.error || !result.data?.id) {
      return {
        success: false,
        code: "SEND_FAILED",
        message:
          "Unable to send your message. Please try again later.",
      };
    }

    return {
      success: true,
      messageId: result.data.id,
    };
  } catch {
    return {
      success: false,
      code: "SEND_FAILED",
      message:
        "Unable to send your message. Please try again later.",
    };
  }
}
