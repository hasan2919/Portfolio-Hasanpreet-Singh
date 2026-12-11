import { z } from "zod";

import { contactConfig } from "@/config/site";

import type { ContactFormData } from "@/types";

/* =========================================
   VALIDATION CONFIGURATION
========================================= */

const limits = contactConfig.form;

export const contactEnquiryTypes =
  contactConfig.enquiryTypes;

/* =========================================
   NAME VALIDATION
========================================= */

export const nameSchema = z
  .string({
    error: "Please enter your full name.",
  })
  .refine(
    (value) => !/[\u0000-\u001F\u007F]/.test(value),
    {
      message: "Name contains invalid characters.",
    }
  )
  .pipe(
    z.string()
      .trim()
      .min(
        limits.minNameLength,
        `Name must contain at least ${limits.minNameLength} characters.`
      )
      .max(
        limits.maxNameLength,
        `Name must not exceed ${limits.maxNameLength} characters.`
      )
      .refine(
        (value) => /\p{L}/u.test(value),
        {
          message: "Please enter a valid name.",
        }
      )
  );

/* =========================================
   EMAIL VALIDATION
========================================= */

export const emailSchema = z
  .string({
    error: "Please enter your email address.",
  })
  .refine(
    (value) => !/[\u0000-\u001F\u007F]/.test(value),
    {
      message: "Email contains invalid characters.",
    }
  )
  .pipe(
    z.string()
      .trim()
      .min(1, "Email address is required.")
      .max(
        limits.maxEmailLength,
        `Email must not exceed ${limits.maxEmailLength} characters.`
      )
      .pipe(
        z.email({
          error: "Please enter a valid email address.",
        })
      )
  );

/* =========================================
   PHONE VALIDATION
========================================= */

export const phoneSchema = z
  .string({
    error: "Please enter a valid phone number.",
  })
  .refine(
    (value) => !/[\u0000-\u001F\u007F]/.test(value),
    {
      message:
        "Phone number contains invalid characters.",
    }
  )
  .pipe(
    z.string()
      .trim()
      .max(
        limits.maxPhoneLength,
        `Phone number must not exceed ${limits.maxPhoneLength} characters.`
      )
      .refine(
        (value) =>
          value === "" ||
          /^\+?[\d ().-]+$/.test(value),
        {
          message:
            "Please enter a valid phone number.",
        }
      )
      .refine(
        (value) => {
          if (value === "") {
            return true;
          }

          const digitCount =
            value.replace(/\D/g, "").length;

          return digitCount >= 7 &&
            digitCount <= 15;
        },
        {
          message:
            "Phone number must contain between 7 and 15 digits.",
        }
      )
  )
  .optional()
  .transform(
    (value) => value || undefined
  );

/* =========================================
   ENQUIRY TYPE VALIDATION
========================================= */

export const enquiryTypeSchema = z.enum(
  contactEnquiryTypes,
  {
    error: "Please select a valid enquiry type.",
  }
);

/* =========================================
   SUBJECT VALIDATION
========================================= */

export const subjectSchema = z
  .string({
    error: "Please enter a subject.",
  })
  .refine(
    (value) => !/[\u0000-\u001F\u007F]/.test(value),
    {
      message:
        "Subject contains invalid characters.",
    }
  )
  .pipe(
    z.string()
      .trim()
      .min(
        limits.minSubjectLength,
        `Subject must contain at least ${limits.minSubjectLength} characters.`
      )
      .max(
        limits.maxSubjectLength,
        `Subject must not exceed ${limits.maxSubjectLength} characters.`
      )
  );

/* =========================================
   MESSAGE VALIDATION
========================================= */

export const messageSchema = z
  .string({
    error: "Please enter your message.",
  })
  .refine(
    (value) =>
      !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/
        .test(value),
    {
      message:
        "Message contains invalid characters.",
    }
  )
  .transform(
    (value) =>
      value.replace(/\r\n?/g, "\n").trim()
  )
  .pipe(
    z.string()
      .min(
        limits.minMessageLength,
        `Message must contain at least ${limits.minMessageLength} characters.`
      )
      .max(
        limits.maxMessageLength,
        `Message must not exceed ${limits.maxMessageLength} characters.`
      )
  );

/* =========================================
   CONTACT FORM SCHEMA
========================================= */

export const contactFormSchema = z.strictObject({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  enquiryType: enquiryTypeSchema,
  subject: subjectSchema,
  message: messageSchema,
});

/* =========================================
   VALIDATION TYPES
========================================= */

export type ContactFormInput =
  z.input<typeof contactFormSchema>;

export type ContactFormOutput =
  z.output<typeof contactFormSchema>;

export type ContactFormField =
  keyof ContactFormData;

export type ContactFormErrors = Partial<
  Record<ContactFormField | "_form", string[]>
>;

export type ContactValidationResult =
  | {
      success: true;
      data: ContactFormData;
    }
  | {
      success: false;
      errors: ContactFormErrors;
    };

export type FieldValidationResult =
  | {
      success: true;
    }
  | {
      success: false;
      errors: string[];
    };

/* =========================================
   DEFAULT FORM VALUES
========================================= */

export const defaultContactFormValues:
  Readonly<ContactFormInput> = Object.freeze({
    name: "",
    email: "",
    phone: "",
    enquiryType: "Job Opportunity",
    subject: "",
    message: "",
  });

/* =========================================
   FIELD SCHEMA MAP
========================================= */

const fieldSchemas = {
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  enquiryType: enquiryTypeSchema,
  subject: subjectSchema,
  message: messageSchema,
} satisfies Record<ContactFormField, z.ZodType>;

/* =========================================
   ERROR FORMATTING
========================================= */

export function formatContactFormErrors(
  error: z.ZodError
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  for (const issue of error.issues) {
    const path = issue.path[0];

    const field =
      typeof path === "string" &&
      Object.prototype.hasOwnProperty.call(
        fieldSchemas,
        path
      )
        ? (path as ContactFormField)
        : "_form";

    const existing = errors[field] ?? [];

    if (!existing.includes(issue.message)) {
      errors[field] = [
        ...existing,
        issue.message,
      ];
    }
  }

  return errors;
}

/* =========================================
   COMPLETE FORM VALIDATION
========================================= */

export function validateContactForm(
  input: unknown
): ContactValidationResult {
  const result =
    contactFormSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      errors: formatContactFormErrors(
        result.error
      ),
    };
  }

  const {
    phone,
    ...requiredFields
  } = result.data;

  const data: ContactFormData =
    phone === undefined
      ? requiredFields
      : {
          ...requiredFields,
          phone,
        };

  return {
    success: true,
    data,
  };
}

/* =========================================
   INDIVIDUAL FIELD VALIDATION
========================================= */

export function validateContactField(
  field: ContactFormField,
  value: unknown
): FieldValidationResult {
  if (
    !Object.prototype.hasOwnProperty.call(
      fieldSchemas,
      field
    )
  ) {
    return {
      success: false,
      errors: ["Unknown contact form field."],
    };
  }

  const schema = fieldSchemas[field];

  const result = schema.safeParse(value);

  if (result.success) {
    return {
      success: true,
    };
  }

  return {
    success: false,
    errors: Array.from(
      new Set(
        result.error.issues.map(
          (issue) => issue.message
        )
      )
    ),
  };
}

/* =========================================
   FORM RESET UTILITY
========================================= */

export function getDefaultContactFormValues():
  ContactFormInput {
  return {
    ...defaultContactFormValues,
  };
}
