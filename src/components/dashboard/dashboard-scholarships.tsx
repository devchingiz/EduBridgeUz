import {
  ArrowRight,
  BookMarked,
  CalendarClock,
  GraduationCap,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { VerificationBadge } from "@/components/catalog/verification";
import {
  StudyCardBackdrop,
  StudyCardHeading,
  StudySectionHeading,
} from "@/components/dashboard/study-decor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FUNDING_LABELS, type FundingTypeValue } from "@/lib/catalog/constants";
import type { ScholarshipListItem } from "@/lib/catalog/queries";
import { countryName } from "@/lib/data/countries";

export function DashboardScholarships({
  items,
  total,
  searchHref,
  personalized,
}: {
  items: ScholarshipListItem[];
  total: number;
  searchHref: string;
  personalized: boolean;
}) {
  const filteredEmpty = personalized && total === 0;

  return (
    <section className="space-y-4" aria-labelledby="dashboard-scholarships">
      <StudySectionHeading
        id="dashboard-scholarships"
        index="03"
        eyebrow="Funding atlas"
        title="Scholarship matches"
        description={
          personalized
            ? "Source-linked leads filtered by your study profile."
            : "Source-linked funding leads from the verified catalog."
        }
        icon={BookMarked}
        action={
          <Button asChild size="sm" variant="outline">
            <Link href={searchHref}>
              View all scholarships <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <Card className="relative overflow-hidden">
        <StudyCardBackdrop icon={GraduationCap} pattern="grid" formula="∞" />
        <CardHeader className="relative pb-3">
          <StudyCardHeading
            icon={Wallet}
            kicker="Scholarship dossier"
            title={personalized ? "Matched to your profile" : "Explore funding"}
            description={
              total > 0
                ? personalized
                  ? `${total} source-checked scholarship${total === 1 ? "" : "s"} ${total === 1 ? "matches" : "match"} your study profile. Open official rules before applying.`
                  : `${total} source-checked scholarship${total === 1 ? "" : "s"} in the catalog. Open official rules before applying.`
                : filteredEmpty
                  ? "No scholarships match these profile filters yet. Browse the full catalog or adjust your study profile."
                  : "No scholarships are published yet. Check back after the next catalog review."
            }
          />
        </CardHeader>
        <CardContent className="relative">
          {items.length ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((scholarship) => (
                <li key={scholarship.id}>
                  <Link
                    href={`/dashboard/scholarships/${scholarship.slug}`}
                    className="surface-card hover:border-primary/30 group relative isolate flex h-full flex-col gap-3 overflow-hidden p-4 transition-colors"
                  >
                    <div
                      aria-hidden="true"
                      className="study-grid absolute inset-0 -z-10 opacity-55"
                    />
                    <BookMarked
                      aria-hidden="true"
                      strokeWidth={1.05}
                      className="text-primary/[0.05] pointer-events-none absolute -right-3 -bottom-4 -z-10 size-20"
                    />
                    <span
                      aria-hidden="true"
                      className="bg-primary/15 absolute inset-y-3 left-0 -z-10 w-0.5 rounded-full"
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] leading-5 font-semibold">
                          {scholarship.name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 truncate text-[11.5px]">
                          {scholarship.providerName}
                        </p>
                      </div>
                      <VerificationBadge status={scholarship.status} />
                    </div>

                    <p className="text-muted-foreground line-clamp-2 text-[12px] leading-5">
                      {scholarship.summary}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-1.5">
                      <Badge variant="brand">
                        {FUNDING_LABELS[
                          scholarship.fundingType as FundingTypeValue
                        ] ?? "Funding"}
                      </Badge>
                      {scholarship.hostCountryCode ? (
                        <Badge variant="muted">
                          {countryName(scholarship.hostCountryCode)}
                        </Badge>
                      ) : null}
                      {scholarship.deadlineCount > 0 ? (
                        <Badge variant="outline">
                          <CalendarClock aria-hidden="true" />
                          {scholarship.deadlineCount}
                          {scholarship.deadlineCount === 1
                            ? " deadline"
                            : " deadlines"}
                        </Badge>
                      ) : (
                        <Badge variant="outline">No dated cycle</Badge>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-border bg-muted/30 rounded-xl border border-dashed p-6 text-center">
              <p className="text-sm font-medium">No matches yet</p>
              <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-[12.5px] leading-5">
                {filteredEmpty
                  ? "No scholarships match this nationality, degree, and field combination yet. Browse the full catalog or update your study profile."
                  : "Add your nationality, degree, and field in your study profile, or browse the full scholarship catalog for other leads."}
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href={searchHref}>Browse scholarships</Link>
              </Button>
            </div>
          )}

          <p className="text-muted-foreground mt-4 text-[11.5px] leading-5">
            A match is a lead, not a funding guarantee. Always confirm
            eligibility, amounts, and deadlines with the provider.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
