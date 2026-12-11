import Link from "next/link";

import { brandConfig } from "@/config/site";
import { navigationConfig } from "@/data/navigation";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary text-[0.8rem] font-bold tracking-[-0.04em] text-primary-foreground",
        className
      )}
    >
      {brandConfig.initials}
    </span>
  );
}

export function Logo({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={navigationConfig.brandHref}
      onClick={onNavigate}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        className
      )}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[0.95rem] font-semibold tracking-tight text-foreground">
          {brandConfig.name}
        </span>
        <span className="mt-1 hidden text-[0.62rem] font-semibold tracking-[0.18em] text-muted uppercase sm:block">
          Full-Stack SDE
        </span>
      </span>
      <span className="sr-only">, home page</span>
    </Link>
  );
}
