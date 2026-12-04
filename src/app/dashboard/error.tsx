"use client";

import { AlertTriangle, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const referenceId =
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <section
      role="alert"
      className="surface-card relative overflow-hidden px-6 py-12 text-center sm:py-16"
    >
      <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300">
        <AlertTriangle aria-hidden="true" className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-[-0.025em]">
        This workspace section couldn’t load
      </h1>
      <p className="text-muted-foreground mx-auto mt-2 max-w-lg text-sm leading-6">
        Your account and saved information are unchanged. Try loading this
        section again.
      </p>
      {referenceId ? (
        <p className="text-muted-foreground mt-3 font-mono text-xs">
          Reference: {referenceId}
        </p>
      ) : null}
      <Button type="button" className="mt-5" onClick={retry}>
        <RotateCw aria-hidden="true" />
        Try again
      </Button>
    </section>
  );
}
