import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Consistent, friendly empty state for list-based sections. The actions are
 * always real links or forms supplied by the caller.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "surface-card relative overflow-hidden px-6 py-12 text-center sm:py-16",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="study-dots pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="bg-primary/10 pointer-events-none absolute -top-20 left-1/2 size-52 -translate-x-1/2 rounded-full blur-3xl"
      />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <span className="border-primary/15 bg-accent text-primary grid size-14 place-items-center rounded-2xl border shadow-sm">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-5 text-lg font-semibold tracking-[-0.02em]">
          {title}
        </h2>
        <p className="text-muted-foreground mt-1.5 text-sm leading-6">
          {description}
        </p>
        {action ? (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {action}
          </div>
        ) : null}
      </div>
    </div>
  );
}
