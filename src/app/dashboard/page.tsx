import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Calculator,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  LibraryBig,
  Microscope,
  NotebookPen,
  ScrollText,
  Search,
  Sigma,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { CatalogBenchmarkPanel } from "@/components/catalog/catalog-benchmark-panel";
import { FavoriteButton } from "@/components/catalog/favorite-button";
import { DashboardProfileCard } from "@/components/dashboard/dashboard-profile-card";
import {
  DashboardHeroBackdrop,
  EducationalBackdrop,
} from "@/components/dashboard/educational-backdrop";
import { ProfileCompletionRing } from "@/components/dashboard/profile-completion";
import { DashboardScholarships } from "@/components/dashboard/dashboard-scholarships";
import { GateBanner } from "@/components/dashboard/gate-banner";
import {
  StudyCardBackdrop,
  StudyCardHeading,
  StudyIconTile,
  StudySectionHeading,
} from "@/components/dashboard/study-decor";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getWorkspaceStatus, requireUser } from "@/lib/auth/dal";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { getCatalogBenchmarks } from "@/lib/catalog/benchmarks";
import {
  dashboardScholarshipSearchHref,
  hasActiveScholarshipFilters,
  parseScholarshipFilters,
} from "@/lib/catalog/filters";
import { parseUniversityDiscoveryFilters } from "@/lib/catalog/discovery-filters";
import { listUniversityDiscovery } from "@/lib/catalog/discovery-queries";
import { listScholarships } from "@/lib/catalog/queries";
import { VERIFICATION_LABELS } from "@/lib/catalog/constants";
import { countryName } from "@/lib/data/countries";
import { degreeLabel } from "@/lib/data/fields";
import { firstName, formatDate, relativeTime } from "@/lib/format";
import {
  getCalendarApplications,
  getWorkspaceAnalytics,
} from "@/lib/workspace/service";
import { APPLICATION_STATUS_LABELS } from "@/lib/workspace/constants";
import {
  URGENCY_LABELS,
  deadlineDistanceLabel,
  getDeadlineUrgency,
  isClosedStatus,
  type DeadlineUrgency,
} from "@/lib/workspace/application-board";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const STAGE_COLORS = [
  "bg-primary",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-teal-500",
  "bg-indigo-400",
  "bg-slate-400",
] as const;

const URGENCY_TONES: Record<
  DeadlineUrgency,
  "warning" | "brand" | "secondary" | "muted"
> = {
  overdue: "warning",
  "due-soon": "warning",
  upcoming: "brand",
  later: "secondary",
  "no-deadline": "muted",
  closed: "muted",
};

function StatTile({
  icon: Icon,
  index,
  label,
  value,
  detail,
  progress = 0,
}: {
  icon: typeof GraduationCap;
  index: string;
  label: string;
  value: string | number;
  detail: string;
  progress?: number;
}) {
  const meter = Math.min(100, Math.max(0, Math.round(progress)));
  return (
    <Card className="group hover:border-primary/30 relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-30px_rgb(79_70_229/0.6)]">
      <div
        aria-hidden="true"
        className="study-dots pointer-events-none absolute inset-0 opacity-70"
      />
      <Icon
        aria-hidden="true"
        strokeWidth={1.1}
        className="text-primary/[0.055] pointer-events-none absolute -right-2 -bottom-2 size-20"
      />
      <CardContent className="relative p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <StudyIconTile icon={Icon} />
          <span className="text-muted-foreground/50 font-mono text-[9px] font-semibold tracking-[0.18em]">
            {index}
          </span>
        </div>
        <p className="text-muted-foreground mt-3 text-xs font-medium">
          {label}
        </p>
        <p className="mt-1.5 text-2xl leading-none font-semibold tracking-[-0.03em]">
          {value}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <span
            aria-hidden="true"
            className="bg-muted h-1 flex-1 overflow-hidden rounded-full"
          >
            <span
              className="from-primary block h-full rounded-full bg-gradient-to-r via-indigo-400 to-sky-400"
              style={{ width: `${meter}%` }}
            />
          </span>
          <span className="text-muted-foreground/60 font-mono text-[9px] tabular-nums">
            {meter}%
          </span>
        </div>
        <p className="border-border/70 text-muted-foreground mt-2 border-t border-dashed pt-2 text-[11px]">
          {detail}
        </p>
      </CardContent>
    </Card>
  );
}

function deadlineParts(date: Date) {
  return {
    month: new Intl.DateTimeFormat("en", {
      month: "short",
      timeZone: "UTC",
    })
      .format(date)
      .toUpperCase(),
    day: new Intl.DateTimeFormat("en", {
      day: "2-digit",
      timeZone: "UTC",
    }).format(date),
  };
}

function formatMinor(amountMinor: number, currency: string): string {
  const digits =
    new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2;
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: digits,
  }).format(amountMinor / 10 ** digits);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const benchmarksPromise = getCatalogBenchmarks();
  const status = await getWorkspaceStatus(session.user);
  const benchmarks = await benchmarksPromise;
  const profile = status.profile;
  const profileCompletionPercent = Math.round(
    [
      Boolean(profile?.nationality),
      Boolean(profile?.residenceCountry),
      Boolean(profile?.targetDegree),
      Boolean(profile?.fieldsOfStudy.length),
    ].filter(Boolean).length * 25,
  );

  const scholarshipFilters = parseScholarshipFilters({});
  if (profile?.nationality)
    scholarshipFilters.nationalities = [profile.nationality];
  if (profile?.targetDegree)
    scholarshipFilters.degrees = [profile.targetDegree];
  if (profile?.fieldsOfStudy.length) {
    scholarshipFilters.fields = [profile.fieldsOfStudy[0]];
  }
  const scholarshipPromise = listScholarships(
    scholarshipFilters,
    session.user.id,
  );
  const universitiesPromise = listUniversityDiscovery(
    parseUniversityDiscoveryFilters({}),
    session.user.id,
  );

  const [analytics, calendarApplications] = status.canUseWorkspace
    ? await Promise.all([
        getWorkspaceAnalytics(session.user.id),
        getCalendarApplications(session.user.id),
      ])
    : [null, []];
  const [scholarships, universities] = await Promise.all([
    scholarshipPromise,
    universitiesPromise,
  ]);
  const now = new Date();
  const todayUtc = new Date(now);
  todayUtc.setUTCHours(0, 0, 0, 0);
  const deadlineWindowUtc = new Date(todayUtc.getTime() + 30 * 86400000);
  const upcomingDeadlineCount = calendarApplications.filter(
    (application) =>
      application.deadline &&
      application.deadline >= todayUtc &&
      application.deadline <= deadlineWindowUtc &&
      !["ACCEPTED", "REJECTED"].includes(application.status),
  ).length;

  const steps = [
    {
      label: "Add your study preferences",
      done: status.profileComplete,
      href: "/dashboard/profile",
    },
    ...(status.isMinor
      ? [
          {
            label: "Record guardian consent",
            done: status.guardianConsentGranted,
            href: "/dashboard/guardian-consent",
          },
        ]
      : []),
  ];

  const completed = steps.filter((step) => step.done).length;
  const upcoming = calendarApplications
    .filter(
      (application) => application.deadline && application.deadline >= todayUtc,
    )
    .slice(0, 5);
  const quickLinks = [
    {
      href: "/dashboard/applications",
      label: "Applications",
      description: "Track stages and deadlines",
      kicker: "Progress",
      icon: GraduationCap,
      tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300",
      bar: "bg-indigo-400/80",
    },
    {
      href: "/dashboard/universities",
      label: "Explore universities",
      description: "Search the sourced catalog",
      kicker: "Research",
      icon: Search,
      tone: "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
      bar: "bg-sky-400/80",
    },
    {
      href: "/dashboard/documents",
      label: "Documents",
      description: "Keep your files ready",
      kicker: "Portfolio",
      icon: FileText,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
      bar: "bg-emerald-400/80",
    },
    {
      href: "/dashboard/calendar",
      label: "Calendar",
      description: "See what is coming up",
      kicker: "Planning",
      icon: CalendarDays,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
      bar: "bg-amber-400/80",
    },
  ];

  return (
    <div className="relative isolate space-y-6 lg:space-y-8">
      <EducationalBackdrop />
      {params.registered === "1" ? (
        <Alert variant="success">
          Your account is ready. Add your study preferences to personalize your
          workspace.
        </Alert>
      ) : null}

      <section className="academic-hero border-primary/15 relative overflow-hidden rounded-[2rem] border p-6 shadow-[0_24px_70px_-48px_rgb(79_70_229/0.6)] sm:p-8">
        <DashboardHeroBackdrop />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(17rem,0.9fr)] lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">
                <Sparkles aria-hidden="true" className="size-3" />
                Student workspace · {formatDate(now)}
              </p>
              <Badge
                variant="outline"
                className="bg-card/60 border-primary/15 backdrop-blur-sm"
              >
                {ROLE_LABELS[session.user.role]}
              </Badge>
            </div>
            <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-[-0.035em] sm:text-4xl">
              Welcome back, {firstName(session.user.name)}
            </h1>
            <p className="text-muted-foreground mt-3 text-sm leading-6 sm:text-base">
              Your applications, private deadlines, and catalog context in one
              place. Member since {formatDate(session.user.createdAt)}.
            </p>

            <form
              action="/dashboard/universities"
              method="get"
              role="search"
              className="mt-5 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Search universities</span>
                <Search
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
                />
                <input
                  name="q"
                  type="search"
                  maxLength={80}
                  placeholder="Search universities or countries"
                  className="border-input bg-card/85 focus:border-primary/35 focus:ring-primary/10 h-11 w-full rounded-xl border pr-3 pl-10 text-sm shadow-sm transition outline-none focus:ring-2"
                />
              </label>
              <Button type="submit" className="h-11 shrink-0">
                Explore universities
                <ArrowRight aria-hidden="true" />
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="bg-card/65 border-primary/15 gap-1.5 backdrop-blur-sm"
              >
                <Globe2 aria-hidden="true" />
                {profile?.nationality
                  ? countryName(profile.nationality)
                  : "Add nationality"}
              </Badge>
              <Badge
                variant="outline"
                className="bg-card/65 border-primary/15 gap-1.5 backdrop-blur-sm"
              >
                <GraduationCap aria-hidden="true" />
                {profile?.targetDegree
                  ? degreeLabel(profile.targetDegree)
                  : "Set target degree"}
              </Badge>
              <Badge
                variant="outline"
                className="bg-card/65 border-primary/15 gap-1.5 backdrop-blur-sm"
              >
                <BookOpen aria-hidden="true" />
                {profile?.fieldsOfStudy.length
                  ? `${profile.fieldsOfStudy.length} field${
                      profile.fieldsOfStudy.length === 1 ? "" : "s"
                    } selected`
                  : "Choose study fields"}
              </Badge>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button asChild size="sm">
                <Link href="/dashboard/applications">
                  Open application board <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard/profile">
                  Edit profile <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="surface-card relative w-full max-w-sm shrink-0 overflow-hidden py-5 pr-5 pl-10">
            <div
              aria-hidden="true"
              className="study-margin pointer-events-none absolute inset-0 opacity-50"
            />
            <span
              aria-hidden="true"
              className="absolute inset-y-4 left-[27px] flex flex-col justify-between"
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <span
                  key={index}
                  className="border-border bg-background size-2 rounded-full border"
                />
              ))}
            </span>
            <span
              aria-hidden="true"
              className="bg-primary/20 absolute top-0 left-1/2 h-1 w-16 -translate-x-1/2 rounded-b-full"
            />
            <div
              aria-hidden="true"
              className="bg-primary/10 pointer-events-none absolute -top-12 -right-10 size-32 rounded-full blur-2xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-primary/70 font-mono text-[9px] font-semibold tracking-[0.18em] uppercase">
                    Study checklist
                  </p>
                  <p className="mt-1 text-sm font-semibold">Getting started</p>
                </div>
                <Badge
                  variant={completed === steps.length ? "success" : "warning"}
                >
                  {completed}/{steps.length} done
                </Badge>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <ProfileCompletionRing value={profileCompletionPercent} />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium">
                    Profile information
                  </p>
                  <p className="text-muted-foreground mt-1 text-[11.5px] leading-5">
                    {profileCompletionPercent}% of the key study details added.
                  </p>
                  <p className="text-primary/80 mt-1 text-[10.5px] font-medium">
                    Keep it current for better matches
                  </p>
                </div>
              </div>

              <ul className="border-border/70 mt-5 space-y-2.5 border-t pt-4">
                {steps.map((step) => (
                  <li key={step.label} className="flex items-start gap-2.5">
                    {step.done ? (
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      />
                    ) : (
                      <Circle
                        aria-hidden="true"
                        className="text-muted-foreground mt-0.5 size-4 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-[13px] font-medium ${step.done ? "text-muted-foreground line-through" : ""}`}
                      >
                        {step.label}
                      </p>
                      {!step.done ? (
                        <Link
                          href={step.href}
                          className="text-muted-foreground hover:text-foreground text-[12px] underline underline-offset-2"
                        >
                          Open
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <GateBanner status={status} />

      <section aria-label="Quick actions" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="border-primary/10 bg-card text-primary grid size-7 place-items-center rounded-lg border shadow-sm">
              <Compass aria-hidden="true" className="size-3.5" />
            </span>
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
              Study map
            </p>
          </div>
          <p className="text-muted-foreground hidden text-[11px] sm:block">
            From research to application
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map(
            (
              { href, label, description, kicker, icon: Icon, tone, bar },
              index,
            ) => (
              <Link
                key={href}
                href={href}
                className="surface-card group hover:border-primary/40 relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-30px_rgb(79_70_229/0.55)]"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${bar}`}
                />
                <div
                  aria-hidden="true"
                  className="study-grid pointer-events-none absolute inset-0 opacity-55"
                />
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.05}
                  className="text-primary/[0.045] pointer-events-none absolute -right-4 -bottom-5 size-24"
                />
                <div className="relative flex items-start justify-between gap-2">
                  <span className="relative">
                    <span
                      aria-hidden="true"
                      className="border-primary/15 absolute -inset-1.5 rounded-2xl border border-dashed"
                    />
                    <span
                      className={`relative grid size-10 place-items-center rounded-xl ${tone}`}
                    >
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                  </span>
                  <span className="text-muted-foreground/45 font-mono text-[9px] font-semibold tracking-[0.18em]">
                    / 0{index + 1}
                  </span>
                </div>
                <div className="relative mt-3">
                  <p className="text-primary/65 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase">
                    {kicker}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold">{label}</p>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    {description}
                  </p>
                </div>
                <div className="relative mt-3 flex items-center gap-2">
                  <span className="border-border/80 flex-1 border-t border-dashed" />
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground group-hover:text-primary size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            ),
          )}
        </div>
      </section>

      <div
        aria-hidden="true"
        className="border-primary/15 bg-card/55 hidden items-center gap-4 overflow-hidden rounded-2xl border border-dashed px-4 py-2.5 backdrop-blur-sm sm:flex"
      >
        <span className="text-primary/55 font-mono text-[9px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase">
          Academic fields
        </span>
        <span className="bg-border h-4 w-px shrink-0" />
        <div className="text-muted-foreground/70 flex min-w-0 flex-1 items-center gap-5 overflow-hidden font-mono text-[9.5px] tracking-[0.14em] whitespace-nowrap uppercase">
          <span className="flex items-center gap-1.5">
            <Sigma className="text-primary/45 size-3.5" /> Mathematics
          </span>
          <span className="hidden items-center gap-1.5 xl:flex">
            <FlaskConical className="size-3.5 text-emerald-600/50" /> Natural
            sciences
          </span>
          <span className="flex items-center gap-1.5">
            <Calculator className="size-3.5 text-sky-600/50" /> Engineering
          </span>
          <span className="flex items-center gap-1.5">
            <Microscope className="size-3.5 text-violet-600/50" /> Medicine
          </span>
          <span className="hidden items-center gap-1.5 lg:flex">
            <Globe2 className="size-3.5 text-amber-600/50" /> Humanities
          </span>
          <span className="hidden items-center gap-1.5 xl:flex">
            <GraduationCap className="size-3.5 text-rose-600/50" /> Business
          </span>
        </div>
      </div>

      <DashboardProfileCard
        user={session.user}
        profile={profile}
        completionPercent={profileCompletionPercent}
      />

      {analytics ? (
        <>
          <section aria-labelledby="workspace-heading" className="space-y-4">
            <StudySectionHeading
              id="workspace-heading"
              index="01"
              eyebrow="Study tracker"
              title="Your workspace"
              description="Private tracker data — your own notes, statuses, and saved deadlines."
              icon={NotebookPen}
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatTile
                icon={GraduationCap}
                index="A1"
                label="Active applications"
                value={analytics.activeApplications}
                detail={`${analytics.totalApplications} tracked in total`}
                progress={
                  analytics.totalApplications
                    ? (analytics.activeApplications /
                        analytics.totalApplications) *
                      100
                    : 0
                }
              />
              <StatTile
                icon={CalendarClock}
                index="A2"
                label="Deadlines in 30 days"
                value={upcomingDeadlineCount}
                detail="From dates you saved"
                progress={
                  analytics.totalApplications
                    ? (upcomingDeadlineCount / analytics.totalApplications) *
                      100
                    : 0
                }
              />
              <StatTile
                icon={FileText}
                index="A3"
                label="Documents complete"
                value={`${analytics.completedDocuments}/${analytics.documentCount}`}
                detail="Private document library"
                progress={
                  analytics.documentCount
                    ? (analytics.completedDocuments / analytics.documentCount) *
                      100
                    : 0
                }
              />
              <StatTile
                icon={BarChart3}
                index="A4"
                label="Average progress"
                value={`${analytics.averageProgress}%`}
                detail="Across tracked applications"
                progress={analytics.averageProgress}
              />
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Card className="relative flex flex-col overflow-hidden">
              <StudyCardBackdrop
                icon={NotebookPen}
                pattern="blueprint"
                formula="f(x)"
              />
              <CardHeader className="relative pb-3">
                <StudyCardHeading
                  icon={BarChart3}
                  kicker="Progress ledger"
                  title="Application stages"
                  description={`${analytics.totalApplications} tracked applications · based on your saved tracker data.`}
                />
              </CardHeader>
              <CardContent className="relative flex flex-1 flex-col justify-between gap-4">
                {analytics.statusCounts.length ? (
                  <>
                    <div
                      className="bg-muted flex h-2.5 w-full overflow-hidden rounded-full"
                      role="img"
                      aria-label="Distribution of applications across stages"
                    >
                      {analytics.statusCounts.map(
                        ({ status: itemStatus, count }, index) => (
                          <div
                            key={itemStatus}
                            className={
                              STAGE_COLORS[index % STAGE_COLORS.length]
                            }
                            style={{
                              width: `${(count / analytics.totalApplications) * 100}%`,
                            }}
                            title={`${APPLICATION_STATUS_LABELS[itemStatus]}: ${count}`}
                          />
                        ),
                      )}
                    </div>
                    <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
                      {analytics.statusCounts.map(
                        ({ status: itemStatus, count }, index) => (
                          <li
                            key={itemStatus}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span
                              className={`size-2 rounded-full ${STAGE_COLORS[index % STAGE_COLORS.length]}`}
                              aria-hidden="true"
                            />
                            <span className="font-medium">
                              {APPLICATION_STATUS_LABELS[itemStatus]}
                            </span>
                            <span className="text-muted-foreground">
                              {count}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  </>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Add a university to start tracking applications.
                  </p>
                )}
                <Button asChild size="sm" variant="outline" className="w-fit">
                  <Link href="/dashboard/applications">
                    Open application board <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="relative flex flex-col overflow-hidden">
              <StudyCardBackdrop
                icon={CalendarDays}
                pattern="dots"
                formula="∑ t"
              />
              <CardHeader className="relative pb-3">
                <StudyCardHeading
                  icon={CalendarClock}
                  kicker="Study planner"
                  title="Upcoming deadlines"
                  description="Dates you added to your applications, soonest first."
                />
              </CardHeader>
              <CardContent className="relative flex flex-1 flex-col justify-between gap-4">
                {upcoming.length ? (
                  <ul className="divide-border divide-y">
                    {upcoming.map((application) => {
                      const parts = application.deadline
                        ? deadlineParts(application.deadline)
                        : null;
                      const urgency = getDeadlineUrgency(
                        application.deadline,
                        application.status,
                        now,
                      );

                      return (
                        <li key={application.id}>
                          <Link
                            href={`/dashboard/applications/${application.id}`}
                            className="group flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                          >
                            {parts && application.deadline ? (
                              <span className="border-border bg-card group-hover:border-primary/30 border-t-primary/45 flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border border-t-2 shadow-sm transition-colors">
                                <span className="text-muted-foreground text-[9px] font-semibold tracking-wide">
                                  {parts.month}
                                </span>
                                <span className="text-sm leading-none font-semibold">
                                  {parts.day}
                                </span>
                              </span>
                            ) : null}
                            <span className="min-w-0 flex-1">
                              <span className="group-hover:text-primary block truncate text-[13px] font-medium transition-colors">
                                {application.university.name}
                              </span>
                              <span className="text-muted-foreground block truncate text-[11px]">
                                {APPLICATION_STATUS_LABELS[application.status]}
                              </span>
                            </span>
                            <span className="shrink-0 text-right">
                              <Badge variant={URGENCY_TONES[urgency]}>
                                {URGENCY_LABELS[urgency]}
                              </Badge>
                              <span className="text-muted-foreground mt-1 block text-[10px]">
                                {isClosedStatus(application.status)
                                  ? "Outcome recorded"
                                  : deadlineDistanceLabel(
                                      application.deadline,
                                      now,
                                    )}
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No upcoming dates. Add one to an application.
                  </p>
                )}
                <Button asChild size="sm" variant="outline" className="w-fit">
                  <Link href="/dashboard/calendar">
                    Open calendar <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {analytics.recentEvents.length ? (
              <Card className="relative overflow-hidden lg:col-span-2">
                <StudyCardBackdrop
                  icon={ScrollText}
                  pattern="grid"
                  formula="E = mc²"
                />
                <CardHeader className="relative pb-3">
                  <StudyCardHeading
                    icon={ScrollText}
                    kicker="Research log"
                    title="Recent application activity"
                    description="Status changes in your tracker, newest first."
                  />
                </CardHeader>
                <CardContent className="relative">
                  <ul className="divide-border divide-y">
                    {analytics.recentEvents.map((event) => (
                      <li
                        key={event.id}
                        className="flex items-center gap-3 py-2.5"
                      >
                        <span className="bg-muted flex size-7 shrink-0 items-center justify-center rounded-lg">
                          <ArrowRight
                            aria-hidden="true"
                            className="text-muted-foreground size-3.5"
                          />
                        </span>
                        <Link
                          href={`/dashboard/applications/${event.application.id}`}
                          className="min-w-0 flex-1 truncate text-[13px] font-medium hover:underline"
                        >
                          {event.application.university.name}
                          <span className="text-muted-foreground font-normal">
                            {" "}
                            → {APPLICATION_STATUS_LABELS[event.toStatus]}
                          </span>
                        </Link>
                        <time
                          className="text-muted-foreground shrink-0 text-[11px]"
                          dateTime={event.createdAt.toISOString()}
                          title={formatDate(event.createdAt)}
                        >
                          {relativeTime(event.createdAt)}
                        </time>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </>
      ) : null}

      <section aria-labelledby="benchmarks-heading" className="space-y-4">
        <StudySectionHeading
          id="benchmarks-heading"
          index="02"
          eyebrow="Reference desk"
          title="What the catalog can estimate"
          description="Derived estimates from source-bearing catalog records, not university-specific offers."
          icon={LibraryBig}
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/universities">
                Explore universities <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <CatalogBenchmarkPanel benchmarks={benchmarks} variant="compact" />
      </section>

      <section
        aria-labelledby="university-preview-heading"
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <Compass aria-hidden="true" className="size-3.5" />
              University discovery
            </p>
            <h2
              id="university-preview-heading"
              className="mt-1 text-xl font-semibold tracking-[-0.025em]"
            >
              Start with the real catalog
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Browse source-linked universities and verify important details
              before you apply.
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/universities">
              Browse all universities <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {universities.items.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {universities.items.slice(0, 3).map((university) => (
              <article
                key={university.id}
                className="surface-card surface-card-hover flex min-w-0 flex-col p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  {university.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={university.logoUrl}
                      alt=""
                      width={40}
                      height={40}
                      loading="lazy"
                      className="border-border/70 bg-card size-10 shrink-0 rounded-xl border object-contain p-1"
                    />
                  ) : (
                    <span className="bg-accent text-primary grid size-10 shrink-0 place-items-center rounded-xl">
                      <GraduationCap aria-hidden="true" className="size-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                      <Link
                        href={`/dashboard/universities/${university.slug}`}
                        className="hover:text-primary hover:underline"
                      >
                        {university.name}
                      </Link>
                    </h3>
                    <p className="text-muted-foreground mt-1 truncate text-xs">
                      {university.city}, {countryName(university.countryCode)}
                    </p>
                  </div>
                  <FavoriteButton
                    entityType="UNIVERSITY"
                    id={university.id}
                    saved={university.isFavorite}
                    signedIn
                    returnTo="/dashboard"
                    compact
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      university.status === "VERIFIED"
                        ? "success"
                        : university.status === "PARTIALLY_VERIFIED"
                          ? "warning"
                          : "muted"
                    }
                  >
                    {VERIFICATION_LABELS[
                      university.status as keyof typeof VERIFICATION_LABELS
                    ] ?? "Under review"}
                  </Badge>
                  {university.rankingDisplay ? (
                    <Badge variant="outline">
                      QS 2027 · {university.rankingDisplay}
                    </Badge>
                  ) : null}
                </div>
                <div className="border-border/70 mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <span className="text-muted-foreground text-xs">
                    {university.tuitionAmountMinor === null
                      ? "Tuition not reported"
                      : `${formatMinor(
                          university.tuitionAmountMinor,
                          university.tuitionCurrency,
                        )} / year`}
                  </span>
                  <Link
                    href={`/dashboard/universities/${university.slug}`}
                    className="text-primary inline-flex items-center gap-1 text-xs font-semibold"
                  >
                    View details
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-card px-5 py-8 text-center">
            <p className="text-sm font-medium">
              No universities are available yet
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              The catalog preview will appear here when source-reviewed records
              are available.
            </p>
          </div>
        )}
      </section>

      <DashboardScholarships
        items={scholarships.items.slice(0, 3)}
        total={scholarships.total}
        searchHref={dashboardScholarshipSearchHref(scholarshipFilters)}
        personalized={hasActiveScholarshipFilters(scholarshipFilters)}
      />
    </div>
  );
}
