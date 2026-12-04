import {
  BookOpen,
  CheckCircle2,
  Circle,
  Globe2,
  GraduationCap,
  Languages,
  MapPin,
  Sparkles,
  Wallet,
} from "lucide-react";

import { AcademicBackdrop } from "@/components/dashboard/academic-backdrop";
import {
  initials,
  ProfileCompletionRing,
} from "@/components/dashboard/profile-completion";
import { Badge } from "@/components/ui/badge";
import type { WorkspaceProfile } from "@/lib/auth/dal";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { SessionUser } from "@/lib/auth/session";
import { countryName } from "@/lib/data/countries";
import { degreeLabel, ENGLISH_TESTS } from "@/lib/data/fields";
import { formatBudget, formatDate } from "@/lib/format";

function englishLabel(
  test: string | null | undefined,
  score: string | null | undefined,
): string {
  if (!test && !score) return "Not set";
  const label = ENGLISH_TESTS.find((item) => item.value === test)?.label;
  return [label, score].filter(Boolean).join(" · ") || "Not set";
}

export function ProfileHero({
  user,
  profile,
  completionPercent,
  profileComplete,
  canUseWorkspace,
}: {
  user: SessionUser;
  profile: WorkspaceProfile | null;
  completionPercent: number;
  profileComplete: boolean;
  canUseWorkspace: boolean;
}) {
  const fields = profile?.fieldsOfStudy ?? [];

  const summary = [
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
      label: "Target degree",
      value: profile?.targetDegree
        ? degreeLabel(profile.targetDegree)
        : "Not set",
      icon: GraduationCap,
    },
    {
      label: "English test",
      value: englishLabel(profile?.englishTest, profile?.englishScore),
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
    {
      label: "Fields selected",
      value: fields.length ? `${fields.length} of 6` : "Not set",
      icon: BookOpen,
    },
  ];

  const checklist = [
    {
      label: "Study preferences",
      done: profileComplete,
    },
    {
      label: "Target degree",
      done: Boolean(profile?.targetDegree),
    },
    {
      label: "English proficiency",
      done: Boolean(profile?.englishTest || profile?.englishScore),
    },
    {
      label: "Budget guidance",
      done: Boolean(profile?.budgetAmount && profile?.budgetCurrency),
    },
  ];

  const remaining = checklist.filter((item) => !item.done).length;

  return (
    <section className="academic-hero border-primary/15 relative overflow-hidden rounded-[2rem] border p-6 shadow-[0_24px_70px_-48px_rgb(79_70_229/0.6)] sm:p-8">
      <AcademicBackdrop />

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:items-center">
        <div className="min-w-0">
          <p className="eyebrow">
            <Sparkles aria-hidden="true" className="size-3" />
            Academic profile
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="bg-primary text-primary-foreground relative grid size-16 shrink-0 place-items-center rounded-2xl shadow-[0_18px_34px_-18px_var(--primary)] sm:size-[4.5rem]">
              <span className="text-xl font-semibold tracking-[-0.04em]">
                {initials(user.name)}
              </span>
              <span className="border-card bg-card text-primary absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-xl border-2 shadow-sm">
                <GraduationCap aria-hidden="true" className="size-3.5" />
              </span>
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                {user.name}
              </h1>
              <p className="text-muted-foreground mt-1 truncate text-[12.5px]">
                {user.email}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <Badge variant="brand">{ROLE_LABELS[user.role]}</Badge>
                <Badge
                  variant="outline"
                  className="bg-card/60 backdrop-blur-sm"
                >
                  Member since{" "}
                  {formatDate(user.createdAt, { dateStyle: "medium" })}
                </Badge>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground mt-5 max-w-xl text-sm leading-6">
            These preferences quietly shape your university matches, scholarship
            suggestions, and application planning. Update them as your plans
            evolve.
          </p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {summary.map(({ label, value, icon: Icon }) => {
              const unset = value === "Not set";
              return (
                <div
                  key={label}
                  className="border-border/70 bg-card/60 hover:border-primary/25 flex items-start gap-2.5 rounded-2xl border p-3 backdrop-blur-sm transition-colors"
                >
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
                    <p className="text-muted-foreground text-[9.5px] font-semibold tracking-[0.1em] uppercase">
                      {label}
                    </p>
                    <p
                      className={`mt-1 truncate text-[12px] ${
                        unset
                          ? "text-muted-foreground"
                          : "text-foreground font-medium"
                      }`}
                    >
                      {value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card relative overflow-hidden p-5">
          <div
            aria-hidden="true"
            className="bg-primary/10 pointer-events-none absolute -top-12 -right-10 size-32 rounded-full blur-2xl"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Profile strength</p>
              <Badge
                variant={
                  profileComplete
                    ? "success"
                    : completionPercent >= 50
                      ? "brand"
                      : "warning"
                }
              >
                {profileComplete ? (
                  <CheckCircle2 aria-hidden="true" />
                ) : (
                  <Sparkles aria-hidden="true" />
                )}
                {profileComplete ? "Complete" : "In progress"}
              </Badge>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <ProfileCompletionRing value={completionPercent} />
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium">
                  {profileComplete
                    ? "Your core profile is complete"
                    : "A few details are still missing"}
                </p>
                <p className="text-muted-foreground mt-1 text-[11.5px] leading-5">
                  {profileComplete
                    ? "Keep it fresh whenever your study plans change."
                    : `${remaining} of ${checklist.length} optional signals not added yet.`}
                </p>
              </div>
            </div>

            <ul className="border-border/70 mt-5 space-y-2.5 border-t pt-4">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    />
                  ) : (
                    <Circle
                      aria-hidden="true"
                      className="text-muted-foreground size-4 shrink-0"
                    />
                  )}
                  <span
                    className={`text-[12.5px] ${
                      item.done ? "text-muted-foreground" : "font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>

            {canUseWorkspace ? (
              <a
                href="#profile-form"
                className="text-primary mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium underline underline-offset-4"
              >
                Jump to the form
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
