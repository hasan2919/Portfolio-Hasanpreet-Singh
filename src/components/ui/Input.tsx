import {
  useId,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

/* =========================================
   INPUT TYPES
========================================= */

export interface InputProps
  extends ComponentPropsWithRef<"input"> {
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

/* =========================================
   SHARED FIELD STYLES
========================================= */

// text-base keeps the font at 16px so iOS does not
// zoom into focused fields.
export const fieldControlClasses =
  "w-full rounded-control border border-input-border bg-surface text-base text-foreground shadow-card " +
  "placeholder:text-muted transition-[border-color,box-shadow] duration-200 ease-out-soft " +
  "hover:border-muted focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/40 " +
  "disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:opacity-70 " +
  "aria-invalid:border-danger aria-invalid:focus-visible:outline-danger/40";

export function joinIds(
  ...ids: Array<string | false | null | undefined>
): string | undefined {
  const value = ids.filter(Boolean).join(" ");

  return value || undefined;
}

/* =========================================
   FIELD MESSAGES
========================================= */

export function FieldLabel({
  htmlFor,
  required,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium text-foreground"
    >
      {children}
      {required ? (
        <span
          aria-hidden="true"
          className="ml-0.5 text-danger-text"
        >
          *
        </span>
      ) : null}
    </label>
  );
}

export function FieldDescription({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p id={id} className="text-sm text-muted">
      {children}
    </p>
  );
}

export function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      className="flex items-start gap-1.5 text-sm font-medium text-danger-text"
    >
      <CircleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}

/* =========================================
   INPUT
========================================= */

export function Input({
  id,
  label,
  description,
  error,
  leftIcon,
  rightIcon,
  className,
  containerClassName,
  required,
  disabled,
  type = "text",
  ref,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const descriptionId = description
    ? `${inputId}-description`
    : undefined;

  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1.5",
        containerClassName
      )}
    >
      {label ? (
        <FieldLabel htmlFor={inputId} required={required}>
          {label}
        </FieldLabel>
      ) : null}

      <div className="relative">
        {leftIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted [&_svg]:size-4"
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={joinIds(
            ariaDescribedBy,
            descriptionId,
            errorId
          )}
          className={cn(
            fieldControlClasses,
            "h-11 px-3.5",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            className
          )}
          {...props}
        />

        {rightIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted [&_svg]:size-4"
          >
            {rightIcon}
          </span>
        ) : null}
      </div>

      {description && descriptionId ? (
        <FieldDescription id={descriptionId}>
          {description}
        </FieldDescription>
      ) : null}

      {error && errorId ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : null}
    </div>
  );
}
