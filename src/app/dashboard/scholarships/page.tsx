import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles, Wallet, X } from "lucide-react";

import { ScholarshipFiltersForm } from "@/components/catalog/filters";
import { EmptyResults, Pagination } from "@/components/catalog/pagination";
import { DashboardScholarshipCard } from "@/components/dashboard/dashboard-scholarship-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { requireWorkspace } from "@/lib/auth/dal";
import {
  dashboardScholarshipSearchHref,
  hasActiveScholarshipFilters,
  parseScholarshipFilters,
  removeScholarshipFilterHref,
} from "@/lib/catalog/filters";
import { getCatalogOptions, listScholarships } from "@/lib/catalog/queries";
import {
  FUNDING_COVERAGE_LABELS,
  FUNDING_LABELS,
} from "@/lib/catalog/constants";
import { countryName } from "@/lib/data/countries";
import { degreeLabel } from "@/lib/data/fields";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Scholarships",
  robots: { index: false, follow: false },
};

export default async function DashboardScholarshipsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, session] = await Promise.all([
    searchParams,
    requireWorkspace(),
  ]);
  const filters = parseScholarshipFilters(params);
  const active = hasActiveScholarshipFilters(filters);

  const [result, options] = await Promise.all([
    listScholarships(filters, session.user.id),
    getCatalogOptions(),
  ]);

  const profile = session.status.profile;
  const profileFilters = parseScholarshipFilters({});
  if (profile?.nationality)
    profileFilters.nationalities = [profile.nationality];
  if (profile?.targetDegree) profileFilters.degrees = [profile.targetDegree];
  if (profile?.fieldsOfStudy.length) {
    profileFilters.fields = [profile.fieldsOfStudy[0]];
  }
  const profileReady = hasActiveScholarshipFilters(profileFilters);

  const activeChips: { label: string; href: string }[] = [];
  if (filters.q)
    activeChips.push({
      label: `“${filters.q}”`,
      href: removeScholarshipFilterHref(filters, "q"),
    });
  for (const country of filters.hostCountries)
    activeChips.push({
      label: countryName(country),
      href: removeScholarshipFilterHref(filters, "hostCountries", country),
    });
  for (const funding of filters.funding)
    activeChips.push({
      label: FUNDING_LABELS[funding],
      href: removeScholarshipFilterHref(filters, "funding", funding),
    });
  for (const degree of filters.degrees)
    activeChips.push({
      label: degreeLabel(degree),
      href: removeScholarshipFilterHref(filters, "degrees", degree),
    });
  for (const field of filters.fields)
    activeChips.push({
      label: field,
      href: removeScholarshipFilterHref(filters, "fields", field),
    });
  for (const nationality of filters.nationalities)
    activeChips.push({
      label: `Nationality: ${countryName(nationality)}`,
      href: removeScholarshipFilterHref(filters, "nationalities", nationality),
    });
  for (const coverage of filters.coverage)
    activeChips.push({
      label: `Coverage: ${FUNDING_COVERAGE_LABELS[coverage]}`,
      href: removeScholarshipFilterHref(filters, "coverage", coverage),
    });
  if (filters.deadline)
    activeChips.push({
      label: `Deadline: ${filters.deadline.replaceAll("_", " ")}`,
      href: removeScholarshipFilterHref(filters, "deadline"),
    });
  if (filters.applicationStatus)
    activeChips.push({
      label: `Status: ${filters.applicationStatus}`,
      href: removeScholarshipFilterHref(filters, "applicationStatus"),
    });
  if (filters.verifiedOnly)
    activeChips.push({
      label: "Verified only",
      href: removeScholarshipFilterHref(filters, "verifiedOnly"),
    });
  if (filters.internationalOnly)
    activeChips.push({
      label: "International students",
      href: removeScholarshipFilterHref(filters, "internationalOnly"),
    });
  const sortLabels: Record<string, string> = {
    relevant: "Most relevant",
    recent: "Recently added",
    deadline_asc: "Nearest deadline",
    deadline_desc: "Farthest deadline",
    funded: "Fully funded first",
    name_asc: "A–Z",
    name_desc: "Z–A",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Funding explorer"
        title="Explore Scholarships"
        description="Filter source-linked funding leads and keep the ones worth chasing. Every record points to the provider's official rules; a match is a lead, never a funding guarantee."
        icon={Wallet}
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />

      {profileReady ? (
        <div className="surface-card border-primary/20 bg-accent/40 flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">
                Start from your study profile
              </p>
              <p className="text-muted-foreground mt-0.5 text-[12px] leading-5">
                Apply your nationality, target degree, and first study field in
                one click. You can still adjust any filter afterwards.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href={dashboardScholarshipSearchHref(profileFilters)}>
              Apply profile filters
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-6">
          <ScholarshipFiltersForm
            filters={filters}
            hostCountries={options.scholarshipHostCountries}
            action="/dashboard/scholarships"
            clearHref="/dashboard/scholarships"
          />
        </aside>

        <section
          aria-labelledby="dashboard-scholarship-results"
          className="min-w-0 space-y-4"
        >
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="text-muted-foreground flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.12em] uppercase">
                <Wallet aria-hidden="true" className="size-3.5" />
                Results
              </p>
              <h2
                id="dashboard-scholarship-results"
                className="mt-1 text-lg font-semibold"
              >
                {result.total === 0
                  ? "No scholarships found"
                  : `${result.total} scholarship${result.total === 1 ? "" : "s"}`}
              </h2>
              {activeChips.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeChips.map((chip) => (
                    <Link
                      key={`${chip.label}-${chip.href}`}
                      href={chip.href}
                      className="bg-muted text-muted-foreground hover:bg-muted/70 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition-colors"
                    >
                      {chip.label}
                      <X aria-hidden="true" className="size-3" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground hidden text-[11.5px] sm:block">
                {sortLabels[filters.sort]} · No sponsored placements
              </p>
              {active ? (
                <Button asChild size="sm" variant="ghost">
                  <Link href="/dashboard/scholarships">Clear</Link>
                </Button>
              ) : null}
            </div>
          </div>

          {result.items.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((scholarship) => (
                <DashboardScholarshipCard
                  key={scholarship.id}
                  scholarship={scholarship}
                />
              ))}
            </div>
          ) : (
            <EmptyResults
              title="No scholarships match these filters"
              description="Try a broader nationality, degree, or field. EduBridge only lists scholarships checked against an official provider page."
              action={
                active ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/dashboard/scholarships">Clear filters</Link>
                  </Button>
                ) : undefined
              }
            />
          )}

          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            hrefForPage={(page) =>
              dashboardScholarshipSearchHref(filters, page)
            }
            totalLabel={`${result.total} result${result.total === 1 ? "" : "s"} · ${filters.pageSize} per page`}
          />
        </section>
      </div>
    </div>
  );
}
