import type { LucideIcon } from "lucide-react";

import { CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Small subject marker used throughout the dashboard to make sections read
 * like pages of a study journal. Purely decorative around real content.
 */
export function StudyIconTile({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "border-primary/10 bg-accent text-accent-foreground relative grid size-9 shrink-0 place-items-center rounded-xl border",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span
        aria-hidden="true"
        className="border-primary/15 bg-card absolute -top-1 -right-1 size-2 rounded-full border"
      />
    </span>
  );
}

/**
 * Section heading with a numbered chapter marker, a subject icon, and an
 * optional action. Shared by catalog and funding sections.
 */
export function StudySectionHeading({
  id,
  index,
  eyebrow,
  title,
  description,
  icon: Icon,
  action,
}: {
  id?: string;
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <StudyIconTile icon={Icon} />
        <div className="min-w-0">
          <p className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
            <span className="text-primary/60">{index}</span>
            <span className="text-border mx-1.5">/</span>
            {eyebrow}
          </p>
          <h2 id={id} className="mt-1 text-lg font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          {description ? (
            <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
              {description}
            </p>
          ) : null}
          <span
            aria-hidden="true"
            className="from-primary/40 mt-2 block h-px w-16 bg-gradient-to-r to-transparent"
          />
        </div>
      </div>
      {action}
    </div>
  );
}

/** Card-level heading with a subject icon and a notebook-style kicker. */
export function StudyCardHeading({
  icon: Icon,
  kicker,
  title,
  description,
  children,
  className,
}: {
  icon: LucideIcon;
  kicker: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <StudyIconTile icon={Icon} />
        <div className="min-w-0">
          <p className="text-primary/70 font-mono text-[9.5px] font-semibold tracking-[0.16em] uppercase">
            {kicker}
          </p>
          <CardTitle className="mt-1 text-base">{title}</CardTitle>
          {description ? (
            <CardDescription className="mt-1 text-[12.5px] leading-5">
              {description}
            </CardDescription>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}

/**
 * Decorative paper layer for cards: graph paper or ruled lines, a faint
 * subject watermark, and a corner bracket.
 */
export function StudyCardBackdrop({
  icon: Icon,
  pattern = "grid",
  formula,
  className,
}: {
  icon: LucideIcon;
  pattern?: "grid" | "ruled" | "dots" | "blueprint";
  formula?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-60",
          pattern === "ruled"
            ? "study-ruled"
            : pattern === "dots"
              ? "study-dots"
              : pattern === "blueprint"
                ? "study-blueprint"
                : "study-grid",
        )}
      />
      <Icon
        aria-hidden="true"
        strokeWidth={1.1}
        className="text-primary/[0.055] absolute -right-5 -bottom-6 size-28"
      />
      {formula ? (
        <span className="edu-formula text-primary/[0.07] absolute bottom-3 left-4 text-[11px]">
          {formula}
        </span>
      ) : null}
      <span className="bg-primary/15 absolute top-3 right-3 h-7 w-px" />
      <span className="bg-primary/15 absolute top-3 right-3 h-px w-7" />
      <span className="bg-card border-primary/15 absolute top-1.5 right-1.5 size-2 rounded-full border" />
    </div>
  );
}
