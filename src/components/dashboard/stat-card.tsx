import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

const TONES = {
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
  blue: "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",
} as const;

export type StatTone = keyof typeof TONES;

/**
 * Compact database-backed statistic card shared by the dashboard and section
 * overviews. A progress bar is only rendered when a meaningful ratio exists.
 */
export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "violet",
  progress,
  href,
  className,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: StatTone;
  progress?: number;
  href?: string;
  className?: string;
}) {
  const meter =
    typeof progress === "number"
      ? Math.min(100, Math.max(0, Math.round(progress)))
      : null;

  const content = (
    <div
      className={cn(
        "surface-card surface-card-hover group relative h-full overflow-hidden p-4 sm:p-5",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="dot-field pointer-events-none absolute inset-0 opacity-55"
      />
      <Icon
        aria-hidden="true"
        strokeWidth={1.05}
        className="text-primary/[0.045] pointer-events-none absolute -right-3 -bottom-3 size-24"
      />
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-10 place-items-center rounded-xl shadow-sm",
            TONES[tone],
          )}
        >
          <Icon aria-hidden="true" className="size-[18px]" />
        </span>
        <span className="text-muted-foreground/45 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase">
          Live
        </span>
      </div>
      <p className="text-muted-foreground relative mt-4 text-[11.5px] font-medium">
        {label}
      </p>
      <p className="relative mt-1 text-[1.65rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
        {value}
      </p>
      {meter !== null ? (
        <div className="relative mt-3 flex items-center gap-2">
          <span className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
            <span
              className="from-primary to-brand-secondary block h-full rounded-full bg-gradient-to-r"
              style={{ width: `${meter}%` }}
            />
          </span>
          <span className="text-muted-foreground/60 font-mono text-[9px] tabular-nums">
            {meter}%
          </span>
        </div>
      ) : null}
      {detail ? (
        <p className="border-border/70 text-muted-foreground relative mt-3 border-t border-dashed pt-2.5 text-[11px] leading-5">
          {detail}
        </p>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus-visible:rounded-2xl">
        {content}
      </Link>
    );
  }

  return content;
}
