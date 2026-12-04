import { Info, LibraryBig } from "lucide-react";

import {
  StudyCardBackdrop,
  StudyIconTile,
} from "@/components/dashboard/study-decor";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FUNDING_LABELS, type FundingTypeValue } from "@/lib/catalog/constants";
import { formatCheckedOn, formatMoney } from "@/lib/catalog/format";
import type {
  BenchmarkSource,
  CatalogBenchmarks,
} from "@/lib/catalog/benchmarks";
import { cn } from "@/lib/utils";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function money(amountMinor: number, currency: string): string {
  return formatMoney(amountMinor, currency);
}

function tuitionText(
  benchmark: CatalogBenchmarks["tuition"][number] | undefined,
): string | null {
  if (!benchmark) return null;
  return `${money(benchmark.averageMinor, benchmark.currency)} ${benchmark.period}`;
}

/**
 * Picks a matching currency first, then falls back to annual records. Every
 * caller must label the result as derived context, never as a university quote.
 */
export function catalogTuitionSummary(
  benchmarks: CatalogBenchmarks,
  currency?: string,
): string | null {
  const normalized = currency?.trim().toUpperCase();
  const matching = normalized
    ? benchmarks.tuition.filter((row) => row.currency === normalized)
    : [];
  const selected =
    (normalized
      ? matching[0]
      : (benchmarks.annualTuition[0] ?? benchmarks.tuition[0])) ??
    benchmarks.annualTuition[0] ??
    benchmarks.tuition[0];

  if (!selected) return null;
  if (normalized && selected.currency !== normalized) return null;
  const base = tuitionText(selected);
  if (!base) return null;
  return `${base} · ${selected.sampleSize} sourced record${selected.sampleSize === 1 ? "" : "s"}`;
}

function SourceLine({
  source,
}: {
  source: BenchmarkSource | null | undefined;
}) {
  if (!source?.url) return null;

  return (
    <p className="text-muted-foreground text-[11px] leading-4">
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer noopener"
        className="text-foreground underline underline-offset-2"
      >
        {source.title ?? "Catalog source"}
      </a>
      {source.verifiedAt ? ` · ${formatCheckedOn(source.verifiedAt)}` : ""}
    </p>
  );
}

function BenchmarkLabel() {
  return (
    <Badge variant="warning" className="whitespace-normal">
      <Info aria-hidden="true" />
      Derived estimate · not university-specific
    </Badge>
  );
}

function Metric({
  label,
  value,
  detail,
  source,
}: {
  label: string;
  value: string;
  detail?: string;
  source?: BenchmarkSource | null;
}) {
  return (
    <div className="bg-card rounded-xl border p-4">
      <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
        {label}
      </p>
      <p className="mt-1.5 text-base font-semibold">{value}</p>
      {detail ? (
        <p className="text-muted-foreground mt-1 text-xs leading-5">{detail}</p>
      ) : null}
      {source ? (
        <div className="mt-2">
          <SourceLine source={source} />
        </div>
      ) : null}
    </div>
  );
}

export type BenchmarkStripKind = "scholarship" | "program" | "deadline";

export function hasCatalogBenchmarkData(
  benchmarks: CatalogBenchmarks,
  showTuition = true,
): boolean {
  return Boolean(
    (showTuition && benchmarks.tuition.length) ||
    benchmarks.fundingMix.length ||
    benchmarks.languages.length ||
    benchmarks.intakeMonths.length ||
    benchmarks.averageDurationMonths !== null,
  );
}

export function hasBenchmarkForKind(
  benchmarks: CatalogBenchmarks,
  kind: BenchmarkStripKind,
): boolean {
  if (kind === "scholarship") return benchmarks.fundingMix.length > 0;
  if (kind === "program") {
    return (
      benchmarks.languages.length > 0 ||
      benchmarks.averageDurationMonths !== null
    );
  }
  return benchmarks.intakeMonths.length > 0;
}

export function CatalogBenchmarkPanel({
  benchmarks,
  variant = "full",
  currency,
  showTuition = true,
  className,
}: {
  benchmarks: CatalogBenchmarks;
  variant?: "compact" | "full";
  currency?: string;
  showTuition?: boolean;
  className?: string;
}) {
  if (!hasCatalogBenchmarkData(benchmarks, showTuition)) return null;

  const tuitionRows = !showTuition
    ? []
    : currency
      ? benchmarks.tuition.filter((row) => row.currency === currency)
      : benchmarks.tuition;
  const shownTuition = showTuition
    ? tuitionRows.length
      ? tuitionRows
      : benchmarks.tuition
    : [];
  const tuitionSummary = showTuition
    ? catalogTuitionSummary(benchmarks, currency)
    : null;
  const topLanguage = benchmarks.languages[0];
  const topIntake = benchmarks.intakeMonths[0];
  const topFunding = benchmarks.fundingMix[0];
  const compact = variant === "compact";

  return (
    <Card
      className={cn(
        "border-primary/20 bg-accent/10 relative overflow-hidden shadow-none",
        compact ? "p-4" : "",
        className,
      )}
    >
      <StudyCardBackdrop icon={LibraryBig} pattern="grid" formula="π" />
      <CardHeader className={cn("relative", compact ? "p-0 pb-3" : undefined)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <StudyIconTile icon={LibraryBig} className="size-8 rounded-lg" />
            <CardTitle className={compact ? "text-sm" : "text-base"}>
              Catalog benchmarks
            </CardTitle>
          </div>
          <BenchmarkLabel />
        </div>
        <CardDescription className="text-[12px] leading-5">
          Calculated from source-bearing records already in EduBridge. Use these
          figures only as planning context; they are not a quote or a guarantee
          for any university.
        </CardDescription>
      </CardHeader>
      <CardContent
        className={cn("relative", compact ? "space-y-3 p-0" : "space-y-4")}
      >
        {compact ? (
          <div
            className={`grid gap-3 ${
              showTuition ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            {tuitionSummary ? (
              <div className="border-primary/10 bg-card/65 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.1em] uppercase">
                  Tuition context
                </p>
                <p className="mt-1 text-sm font-medium">{tuitionSummary}</p>
                {benchmarks.tuition[0] ? (
                  <SourceLine
                    source={{
                      url: benchmarks.tuition[0].sourceUrl,
                      title: benchmarks.tuition[0].sourceTitle,
                      verifiedAt: benchmarks.tuition[0].verifiedAt,
                    }}
                  />
                ) : null}
              </div>
            ) : null}
            {topFunding ? (
              <div className="border-primary/10 bg-card/65 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.1em] uppercase">
                  Scholarship mix
                </p>
                <p className="mt-1 text-sm font-medium">
                  {FUNDING_LABELS[topFunding.value as FundingTypeValue] ??
                    topFunding.value}{" "}
                  : {topFunding.count}/{benchmarks.scholarshipRecords} sourced
                  records
                </p>
                <p className="text-muted-foreground mt-1 text-[11px]">
                  No award amounts are stored.
                </p>
              </div>
            ) : null}
            {topLanguage || benchmarks.averageDurationMonths ? (
              <div className="border-primary/10 bg-card/65 rounded-xl border p-3">
                <p className="text-muted-foreground text-[10px] font-semibold tracking-[0.1em] uppercase">
                  Program shape
                </p>
                {topLanguage ? (
                  <p className="mt-1 text-sm font-medium">
                    {topLanguage.value}: {topLanguage.count}/
                    {benchmarks.languageRecords} recorded programs
                  </p>
                ) : null}
                {benchmarks.averageDurationMonths ? (
                  <p className="text-muted-foreground mt-1 text-[11px]">
                    Average duration: {benchmarks.averageDurationMonths} months
                    ({benchmarks.durationRecords} records)
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              {shownTuition.length ? (
                <div className="bg-card rounded-xl border p-4">
                  <p className="text-[13px] font-semibold">Tuition averages</p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Arithmetic mean of published amounts, grouped by currency
                    and stated period. No currency conversion is applied.
                  </p>
                  <div className="mt-3 space-y-3">
                    {shownTuition.map((row) => (
                      <div key={`${row.currency}-${row.period}`}>
                        <p className="text-sm font-medium">
                          {tuitionText(row)} · {row.sampleSize} sourced record
                          {row.sampleSize === 1 ? "" : "s"}
                        </p>
                        <SourceLine
                          source={{
                            url: row.sourceUrl,
                            title: row.sourceTitle,
                            verifiedAt: row.verifiedAt,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              {topFunding ? (
                <div className="bg-card rounded-xl border p-4">
                  <p className="text-[13px] font-semibold">
                    Scholarship funding mix
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Counts of sourced scholarship records by stated funding
                    type.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {benchmarks.fundingMix.map((row) => (
                      <span
                        key={row.value}
                        className="rounded-full border px-2.5 py-1 text-xs"
                      >
                        {FUNDING_LABELS[row.value as FundingTypeValue] ??
                          row.value}{" "}
                        · {row.count}
                      </span>
                    ))}
                  </div>
                  <p className="text-muted-foreground mt-3 text-xs leading-5">
                    The catalog does not store scholarship award amounts, so no
                    numerical scholarship average is calculated.
                  </p>
                  <SourceLine source={benchmarks.scholarshipSource} />
                </div>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {topLanguage ? (
                <Metric
                  label="Recorded language"
                  value={`${topLanguage.value} · ${topLanguage.count}/${benchmarks.languageRecords}`}
                  detail={`${benchmarks.programRecords} sourced program records were checked.`}
                  source={benchmarks.programSource}
                />
              ) : null}
              {benchmarks.averageDurationMonths ? (
                <Metric
                  label="Average duration"
                  value={`${benchmarks.averageDurationMonths} months average`}
                  detail={`${benchmarks.durationRecords} duration records were checked.`}
                  source={benchmarks.programSource}
                />
              ) : null}
              {topIntake ? (
                <Metric
                  label="Common intake month"
                  value={MONTH_NAMES[topIntake.month - 1]}
                  detail={`${topIntake.count} program start records were checked.`}
                  source={benchmarks.programSource}
                />
              ) : null}
            </div>
          </>
        )}
        <p className="text-muted-foreground border-t pt-3 text-[11px] leading-5">
          Method: averages and counts use only visible records with a cited
          source; missing values are excluded. These derived figures do not
          replace an institution&apos;s published offer or deadline.
        </p>
      </CardContent>
    </Card>
  );
}

/** Small, clearly-labelled context line for a specific detail section. */
export function BenchmarkStrip({
  benchmarks,
  kind,
}: {
  benchmarks: CatalogBenchmarks;
  kind: BenchmarkStripKind;
}) {
  if (!hasBenchmarkForKind(benchmarks, kind)) return null;

  const text = (() => {
    if (kind === "scholarship") {
      const top = benchmarks.fundingMix[0];
      return top
        ? `${FUNDING_LABELS[top.value as FundingTypeValue] ?? top.value} is the most common recorded type (${top.count}/${benchmarks.scholarshipRecords}); no award amounts are stored.`
        : null;
    }
    if (kind === "program") {
      const language = benchmarks.languages[0];
      const duration = benchmarks.averageDurationMonths;
      return (
        [
          language
            ? `${language.value} in ${language.count}/${benchmarks.languageRecords} recorded programs`
            : null,
          duration
            ? `${duration}-month average duration (${benchmarks.durationRecords} records)`
            : null,
        ]
          .filter(Boolean)
          .join(" · ") || null
      );
    }
    const month = benchmarks.intakeMonths[0];
    return month
      ? `${MONTH_NAMES[month.month - 1]} appears in ${month.count} program start records. Deadlines are not averaged because they are cycle-specific.`
      : null;
  })();

  if (!text) return null;

  return (
    <p className="bg-accent/40 text-muted-foreground mt-3 rounded-lg border px-3 py-2 text-[12px] leading-5">
      <span className="text-foreground font-medium">Catalog benchmark:</span>{" "}
      {text} <span className="font-medium">Not university-specific.</span>
    </p>
  );
}
