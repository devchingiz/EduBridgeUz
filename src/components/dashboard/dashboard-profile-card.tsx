import {
  BookOpen,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Languages,
  MapPin,
  Sparkles,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { initials } from "@/components/dashboard/profile-completion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";
import { countryName } from "@/lib/data/countries";
import { degreeLabel, ENGLISH_TESTS } from "@/lib/data/fields";
import { formatBudget, formatDate } from "@/lib/format";

type ProfileSnapshot = {
  nationality: string | null;
  residenceCountry: string | null;
  currentDegree: string | null;
  targetDegree: string | null;
  fieldsOfStudy: string[];
  englishTest: string | null;
  englishScore: string | null;
  budgetAmount: number | null;
  budgetCurrency: string | null;
} | null;

function englishLabel(test: string | null, score: string | null): string {
  if (!test && !score) return "Not set";
  const label = ENGLISH_TESTS.find((item) => item.value === test)?.label;
  return [label, score].filter(Boolean).join(" · ");
}

export function DashboardProfileCard({
  user,
  profile,
  completionPercent,
}: {
  user: SessionUser;
  profile: ProfileSnapshot;
  completionPercent: number;
}) {
  const fields = profile?.fieldsOfStudy ?? [];
  const completedChecks = [
    Boolean(profile?.nationality),
    Boolean(profile?.residenceCountry),
    Boolean(profile?.targetDegree),
    Boolean(fields.length),
  ].filter(Boolean).length;
  const missing = [
    !profile?.nationality ? "nationality" : null,
    !profile?.residenceCountry ? "country of residence" : null,
    !profile?.targetDegree ? "target degree" : null,
    !fields.length ? "fields of study" : null,
  ].filter(Boolean) as string[];

  const details = [
    {
      label: "Nationality",
      value: profile?.nationality
        ? countryName(profile.nationality)
        : "Not set",
      icon: Globe2,
    },
    {
      label: "Country of residence",
      value: profile?.residenceCountry
        ? countryName(profile.residenceCountry)
        : "Not set",
      icon: MapPin,
    },
    {
      label: "Current degree",
      value: profile?.currentDegree
        ? degreeLabel(profile.currentDegree)
        : "Not set",
      icon: BookOpen,
    },
    {
      label: "Target degree",
      value: profile?.targetDegree
        ? degreeLabel(profile.targetDegree)
        : "Not set",
      icon: GraduationCap,
    },
    {
      label: "English test",
      value: englishLabel(
        profile?.englishTest ?? null,
        profile?.englishScore ?? null,
      ),
      icon: Languages,
    },
    {
      label: "Annual budget",
      value: formatBudget(
        profile?.budgetAmount ?? null,
        profile?.budgetCurrency ?? null,
      ),
      icon: Wallet,
    },
  ];

  return (
    <section
      aria-labelledby="study-profile-heading"
      className="border-border bg-card relative overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgb(15_23_42/0.03)]"
    >
      <div
        aria-hidden="true"
        className="from-accent/80 pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r via-transparent to-transparent lg:w-1/2"
      />
      <div
        aria-hidden="true"
        className="border-primary/10 pointer-events-none absolute -top-24 -left-20 size-64 rounded-full border"
      />
      <div
        aria-hidden="true"
        className="border-primary/10 pointer-events-none absolute -top-12 -left-8 size-40 rounded-full border"
      />

      <div className="relative grid lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="border-border/70 relative border-b p-6 lg:border-r lg:border-b-0">
          <div className="flex items-center gap-4">
            <div className="bg-primary text-primary-foreground relative grid size-16 shrink-0 place-items-center rounded-2xl shadow-[0_16px_30px_-18px_var(--primary)]">
              <span className="text-lg font-semibold tracking-[-0.04em]">
                {initials(user.name)}
              </span>
              <span className="border-card bg-card text-primary absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-xl border-2 shadow-sm">
                <GraduationCap className="size-3.5" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="eyebrow">Academic profile</p>
              <h2
                id="study-profile-heading"
                className="mt-1 truncate text-xl font-semibold tracking-[-0.03em]"
              >
                {user.name}
              </h2>
              <p className="text-muted-foreground mt-0.5 truncate text-[12px]">
                {user.email}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            <Badge variant="brand">{ROLE_LABELS[user.role]}</Badge>
            <Badge variant="outline">
              Member since {formatDate(user.createdAt, { dateStyle: "medium" })}
            </Badge>
          </div>

          <div className="border-border/80 bg-card/75 mt-6 rounded-2xl border p-4 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] font-medium">Profile strength</p>
              <span className="text-primary text-sm font-semibold">
                {completionPercent}%
              </span>
            </div>
            <div
              className="bg-muted mt-2.5 h-2 overflow-hidden rounded-full"
              role="progressbar"
              aria-label="Study profile completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercent}
            >
              <div
                className="from-primary h-full rounded-full bg-gradient-to-r to-sky-400 transition-[width] duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="text-muted-foreground mt-2 text-[11px] leading-5">
              {missing.length
                ? `${completedChecks} of 4 key details added.`
                : "All key profile details are in place."}
            </p>
          </div>

          <Button asChild size="sm" className="mt-4 w-full">
            <Link href="/dashboard/profile">
              {missing.length ? "Complete your profile" : "Edit study profile"}
            </Link>
          </Button>
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Study profile</p>
              <h3 className="mt-1 text-lg font-semibold tracking-[-0.02em]">
                Your academic direction
              </h3>
              <p className="text-muted-foreground mt-1 max-w-lg text-[12.5px] leading-5">
                These preferences quietly power your university, scholarship,
                and advisor matches.
              </p>
            </div>
            <Badge
              variant={
                completionPercent === 100
                  ? "success"
                  : completionPercent >= 50
                    ? "brand"
                    : "warning"
              }
            >
              {completionPercent === 100 ? (
                <CheckCircle2 aria-hidden="true" />
              ) : (
                <Sparkles aria-hidden="true" />
              )}
              {completionPercent}% complete
            </Badge>
          </div>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {details.map(({ label, value, icon: Icon }) => {
              const unset = value === "Not set";
              return (
                <div
                  key={label}
                  className="border-border/70 bg-muted/25 hover:border-primary/20 rounded-2xl border p-3.5 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-xl ${
                        unset
                          ? "bg-muted text-muted-foreground"
                          : "bg-accent text-accent-foreground"
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.1em] uppercase">
                        {label}
                      </p>
                      <p
                        className={`mt-1 truncate text-[12.5px] ${
                          unset
                            ? "text-muted-foreground"
                            : "text-foreground font-medium"
                        }`}
                      >
                        {value}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden="true" className="text-primary size-3.5" />
              <p className="text-[10px] font-semibold tracking-[0.1em] uppercase">
                Fields of study
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {fields.length ? (
                fields.map((field) => (
                  <Badge key={field} variant="brand">
                    {field}
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground text-[12.5px]">
                  No fields selected yet.
                </span>
              )}
            </div>
          </div>

          {missing.length ? (
            <div className="border-primary/15 bg-accent/45 mt-5 flex flex-col gap-3 rounded-2xl border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="bg-card text-primary grid size-8 shrink-0 place-items-center rounded-xl border shadow-sm">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-medium">
                    Make your matches sharper
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11.5px] leading-5">
                    Add {missing.slice(0, 3).join(", ")}
                    {missing.length > 3 ? " and more" : ""} to tailor the
                    catalog to you.
                  </p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <Link href="/dashboard/profile">Add details</Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
