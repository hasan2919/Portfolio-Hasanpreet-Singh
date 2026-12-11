"use client";

import {
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldControlClasses,
  joinIds,
} from "./Input";

/* =========================================
   TEXTAREA TYPES
========================================= */

export interface TextareaProps
  extends ComponentPropsWithRef<"textarea"> {
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
  /** Shows "current / maxLength" below the field. */
  showCharacterCount?: boolean;
  containerClassName?: string;
}

/* =========================================
   CHARACTER COUNTING
========================================= */

// Uses JavaScript string length, which matches
// Zod's .min() and .max() string checks.
function getValueLength(
  value: TextareaProps["value"]
): number {
  if (value === undefined || value === null) {
    return 0;
  }

  return Array.isArray(value)
    ? value.join(",").length
    : String(value).length;
}

/* =========================================
   TEXTAREA
========================================= */

export function Textarea({
  id,
  label,
  description,
  error,
  showCharacterCount = false,
  className,
  containerClassName,
  required,
  disabled,
  rows = 6,
  maxLength,
  value,
  defaultValue,
  onChange,
  ref,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  const isControlled = value !== undefined;

  // Only used to count characters for
  // uncontrolled textareas.
  const [uncontrolledLength, setUncontrolledLength] =
    useState(() => getValueLength(defaultValue));

  const characterCount = isControlled
    ? getValueLength(value)
    : uncontrolledLength;

  const handleChange = (
    event: ChangeEvent<HTMLTextAreaElement>
  ) => {
    if (!isControlled && showCharacterCount) {
      setUncontrolledLength(
        event.currentTarget.value.length
      );
    }

    onChange?.(event);
  };

  const descriptionId = description
    ? `${textareaId}-description`
    : undefined;

  const errorId = error ? `${textareaId}-error` : undefined;

  const countId = showCharacterCount
    ? `${textareaId}-count`
    : undefined;

  const hasLimit =
    typeof maxLength === "number" && maxLength > 0;

  const isNearLimit =
    hasLimit && characterCount >= maxLength * 0.9;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1.5",
        containerClassName
      )}
    >
      {label ? (
        <FieldLabel
          htmlFor={textareaId}
          required={required}
        >
          {label}
        </FieldLabel>
      ) : null}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        required={required}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={joinIds(
          ariaDescribedBy,
          descriptionId,
          errorId,
          countId
        )}
        className={cn(
          fieldControlClasses,
          "min-h-32 resize-y px-3.5 py-3 leading-relaxed",
          className
        )}
        {...props}
      />

      {(description && descriptionId) || countId ? (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {description && descriptionId ? (
              <FieldDescription id={descriptionId}>
                {description}
              </FieldDescription>
            ) : null}
          </div>

          {/* Not a live region: the count is read when
              the field is focused, not on every keystroke. */}
          {countId ? (
            <p
              id={countId}
              className={cn(
                "ml-auto shrink-0 text-sm tabular-nums",
                isNearLimit
                  ? "font-medium text-warning-text"
                  : "text-muted"
              )}
            >
              {hasLimit
                ? `${characterCount} / ${maxLength}`
                : characterCount}
              <span className="sr-only"> characters</span>
            </p>
          ) : null}
        </div>
      ) : null}

      {error && errorId ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : null}
    </div>
  );
}
