import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Shared page masthead for every dashboard section. It keeps the nine
 * sections visually consistent without changing the data or actions around it.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  actions,
  meta,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "border-border bg-card/82 relative overflow-hidden rounded-[1.6rem] border px-5 py-5 shadow-[0_24px_60px_-48px_rgb(86_54_245/0.5)] backdrop-blur-sm sm:px-6 sm:py-6",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mesh-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="bg-primary/12 pointer-events-none absolute -top-16 -right-12 size-44 rounded-full blur-3xl"
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-primary/80 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.17em] uppercase">
            {Icon ? (
              <span className="border-primary/15 bg-accent text-primary grid size-6 place-items-center rounded-md border">
                <Icon aria-hidden="true" className="size-3.5" />
              </span>
            ) : null}
            {eyebrow}
          </p>
          <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.035em] text-balance sm:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-1.5 max-w-2xl text-[13px] leading-6 sm:text-sm">
              {description}
            </p>
          ) : null}
          {meta ? <div className="mt-3">{meta}</div> : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
