"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  CircleAlert,
  CircleCheck,
  Info,
  Mail,
  Send,
} from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/Button";
import {
  FieldError,
  FieldLabel,
  Input,
  fieldControlClasses,
} from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { contactConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import {
  contactEnquiryTypes,
  getDefaultContactFormValues,
  validateContactField,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormInput,
} from "@/lib/validation";
import type { ApiResponse, EnquiryType } from "@/types";

/* =========================================
   CONTACT FORM
========================================= */

type Status =
  | { kind: "idle" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string }
  | { kind: "unavailable"; message: string };

const limits = contactConfig.form;

const fieldOrder: ContactFormField[] = [
  "name",
  "email",
  "phone",
  "enquiryType",
  "subject",
  "message",
];

function buildMailtoLink(values: ContactFormInput): string {
  const subject = values.subject?.trim()
    ? `[${values.enquiryType}] ${values.subject.trim()}`
    : `Portfolio enquiry: ${values.enquiryType}`;

  const body = [
    values.message?.trim() ?? "",
    "",
    "—",
    values.name?.trim() ?? "",
    values.phone?.trim() ? `Phone: ${values.phone.trim()}` : "",
  ]
    .filter((line, index) => index < 3 || line)
    .join("\n");

  return `mailto:${contactConfig.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export interface ContactFormProps {
  initialEnquiryType?: EnquiryType;
  // True when the server has email delivery configured
  // (RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL).
  submissionEnabled: boolean;
}

export function ContactForm({
  initialEnquiryType,
  submissionEnabled,
}: ContactFormProps) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef<number>(0);
  const isSubmittingRef = useRef(false);

  const [values, setValues] = useState<ContactFormInput>(() => ({
    ...getDefaultContactFormValues(),
    enquiryType: initialEnquiryType ?? "Job Opportunity",
  }));
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactFormField, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [honeypot, setHoneypot] = useState("");

  const fieldId = (field: ContactFormField) => `${formId}-${field}`;

  const validateField = (field: ContactFormField, value: unknown) => {
    const result = validateContactField(field, value);

    setErrors((previous) => {
      const next = { ...previous };

      if (result.success) {
        delete next[field];
      } else {
        next[field] = result.errors;
      }

      return next;
    });
  };

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const field = event.target.name as ContactFormField;
    const value = event.target.value;

    if (!startedAtRef.current) {
      startedAtRef.current = Date.now();
    }

    setValues((previous) => ({ ...previous, [field]: value }));

    // Re-validate as the user types only after the
    // field was left once, to avoid premature errors.
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const handleBlur = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const field = event.target.name as ContactFormField;

    setTouched((previous) => ({ ...previous, [field]: true }));
    validateField(field, event.target.value);
  };

  const focusFirstError = (fieldErrors: ContactFormErrors) => {
    const firstField = fieldOrder.find((field) => fieldErrors[field]?.length);

    if (firstField) {
      document.getElementById(fieldId(firstField))?.focus();
    }
  };

  const showStatus = (next: Status) => {
    setStatus(next);
    // Move focus to the message so screen reader
    // and keyboard users notice the outcome.
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Prevent duplicate submissions, including
    // double clicks before React re-renders.
    if (isSubmittingRef.current) {
      return;
    }

    const validation = validateContactForm(values);

    if (!validation.success) {
      setErrors(validation.errors);
      setTouched(
        Object.fromEntries(fieldOrder.map((field) => [field, true]))
      );
      setStatus({ kind: "idle" });
      focusFirstError(validation.errors);
      return;
    }

    setErrors({});

    if (!submissionEnabled) {
      showStatus({
        kind: "unavailable",
        message:
          "Your message is ready. Use the button below to open it in your email app and send it.",
      });
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setStatus({ kind: "idle" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validation.data,
          website: honeypot,
          startedAt: startedAtRef.current || Date.now(),
        }),
      });

      let payload: ApiResponse | undefined;

      try {
        payload = (await response.json()) as ApiResponse;
      } catch {
        payload = undefined;
      }

      if (response.ok && payload?.success) {
        setValues({
          ...getDefaultContactFormValues(),
          enquiryType: values.enquiryType,
        });
        setTouched({});
        startedAtRef.current = 0;
        showStatus({
          kind: "success",
          message:
            payload.message ||
            "Thank you! Your message has been sent. I'll get back to you soon.",
        });
        return;
      }

      if (payload?.errors) {
        const serverErrors = payload.errors as ContactFormErrors;
        setErrors(serverErrors);
        focusFirstError(serverErrors);
      }

      showStatus({
        kind: response.status === 503 ? "unavailable" : "error",
        message:
          payload?.message ||
          "Something went wrong and your message was not sent. Please try again or email me directly.",
      });
    } catch {
      showStatus({
        kind: "error",
        message:
          "Network error: your message was not sent. Please check your connection and try again, or email me directly.",
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const errorFor = (field: ContactFormField) =>
    touched[field] ? errors[field]?.[0] : undefined;

  const enquiryError = errorFor("enquiryType");

  return (
    <div className="flex flex-col gap-6">
      {!submissionEnabled ? (
        <div className="flex gap-3 rounded-control border border-border bg-surface-elevated p-4 text-sm text-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Fill in the form and it will open in your email app, ready to
            send to{" "}
            <a
              href={`mailto:${contactConfig.email}`}
              className="font-semibold text-foreground underline underline-offset-2"
            >
              {contactConfig.email}
            </a>
            .
          </p>
        </div>
      ) : null}

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        aria-describedby={`${formId}-required-note`}
        className="flex flex-col gap-5"
      >
        <p id={`${formId}-required-note`} className="text-sm text-muted">
          Fields marked with <span aria-hidden="true" className="text-danger-text">*</span>
          <span className="sr-only">an asterisk</span> are required.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id={fieldId("name")}
            name="name"
            label="Full name"
            required
            autoComplete="name"
            maxLength={limits.maxNameLength}
            value={values.name ?? ""}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor("name")}
          />
          <Input
            id={fieldId("email")}
            name="email"
            type="email"
            label="Email address"
            required
            autoComplete="email"
            inputMode="email"
            maxLength={limits.maxEmailLength}
            value={values.email ?? ""}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor("email")}
          />
          <Input
            id={fieldId("phone")}
            name="phone"
            type="tel"
            label="Phone (optional)"
            autoComplete="tel"
            inputMode="tel"
            maxLength={limits.maxPhoneLength}
            value={values.phone ?? ""}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errorFor("phone")}
          />

          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor={fieldId("enquiryType")} required>
              Enquiry type
            </FieldLabel>
            <select
              id={fieldId("enquiryType")}
              name="enquiryType"
              required
              value={values.enquiryType}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={enquiryError ? true : undefined}
              aria-describedby={enquiryError ? `${fieldId("enquiryType")}-error` : undefined}
              className={cn(fieldControlClasses, "h-11 appearance-none bg-[length:16px] bg-[right_0.85rem_center] bg-no-repeat px-3.5 pr-10")}
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
              }}
            >
              {contactEnquiryTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {enquiryError ? (
              <FieldError id={`${fieldId("enquiryType")}-error`}>{enquiryError}</FieldError>
            ) : null}
          </div>
        </div>

        <Input
          id={fieldId("subject")}
          name="subject"
          label="Subject"
          required
          maxLength={limits.maxSubjectLength}
          value={values.subject ?? ""}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errorFor("subject")}
        />

        <Textarea
          id={fieldId("message")}
          name="message"
          label="Message"
          required
          rows={7}
          showCharacterCount
          maxLength={limits.maxMessageLength}
          description={`At least ${limits.minMessageLength} characters.`}
          value={values.message ?? ""}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errorFor("message")}
        />

        {/* Honeypot: hidden from people, often filled by bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${formId}-website`}>Website</label>
          <input
            id={`${formId}-website`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div
          ref={statusRef}
          tabIndex={-1}
          role={status.kind === "idle" ? undefined : "status"}
          aria-live="polite"
          className="outline-none"
        >
          {status.kind === "success" ? (
            <div className="flex gap-3 rounded-control border border-success/30 bg-success-soft p-4 text-sm text-success-text">
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <p>{status.message}</p>
            </div>
          ) : null}

          {status.kind === "error" ? (
            <div className="flex gap-3 rounded-control border border-danger/30 bg-danger-soft p-4 text-sm text-danger-text">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <p>{status.message}</p>
            </div>
          ) : null}

          {status.kind === "unavailable" ? (
            <div className="flex flex-col gap-3 rounded-control border border-warning/30 bg-warning-soft p-4 text-sm text-warning-text">
              <div className="flex gap-3">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p>{status.message}</p>
              </div>
              <ButtonLink
                href={buildMailtoLink(values)}
                variant="primary"
                size="sm"
                leftIcon={<Mail />}
                className="w-fit"
              >
                Send via email app
              </ButtonLink>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="submit"
            size="lg"
            isLoading={isSubmitting}
            loadingText="Sending…"
            rightIcon={<Send />}
          >
            {submissionEnabled ? "Send message" : "Prepare email"}
          </Button>
          <a
            href={`mailto:${contactConfig.email}`}
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Mail aria-hidden="true" className="size-4" />
            Or email {contactConfig.email}
          </a>
        </div>
      </form>
    </div>
  );
}
