"use client";

import { Printer } from "lucide-react";

import { Button, type ButtonProps } from "@/components/ui/Button";

/** Opens the browser print dialog (print or save as PDF). */
export function PrintButton({
  children = "Print / Save as PDF",
  ...props
}: Omit<ButtonProps, "onClick">) {
  return (
    <Button
      {...props}
      onClick={() => window.print()}
      leftIcon={<Printer />}
    >
      {children}
    </Button>
  );
}
