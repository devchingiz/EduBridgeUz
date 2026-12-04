import { cn } from "@/lib/utils";

/** Two-letter monogram used by profile surfaces when no avatar image exists. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);

  return (
    parts
      .map((part) => part[0]?.toUpperCase())
      .join("")
      .slice(0, 2) || "EB"
  );
}

/**
 * Circular completion indicator. It is purely presentational: the accessible
 * value is carried by the wrapping element's ARIA attributes.
 */
export function ProfileCompletionRing({
  value,
  size = "md",
  className,
}: {
  value: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const dimensions =
    size === "lg"
      ? { outer: "size-24", inner: "size-[4.35rem]", text: "text-xl" }
      : size === "sm"
        ? { outer: "size-14", inner: "size-10", text: "text-[12px]" }
        : { outer: "size-20", inner: "size-[3.65rem]", text: "text-lg" };

  return (
    <div
      role="img"
      aria-label={`Profile ${safe}% complete`}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full",
        dimensions.outer,
        className,
      )}
      style={{
        background: `conic-gradient(var(--primary) ${safe * 3.6}deg, var(--muted) 0deg)`,
      }}
    >
      <div
        className={cn(
          "border-border bg-card grid place-items-center rounded-full border shadow-inner",
          dimensions.inner,
        )}
      >
        <span
          className={cn("font-semibold tracking-[-0.03em]", dimensions.text)}
        >
          {safe}%
        </span>
      </div>
    </div>
  );
}
