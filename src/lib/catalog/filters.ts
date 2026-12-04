import { z } from "zod";

import {
  CONTINENTS,
  FUNDING_COVERAGE,
  FUNDING_TYPES,
  INSTITUTION_TYPES,
  type FundingCoverageValue,
  type FundingTypeValue,
} from "@/lib/catalog/constants";
import { COUNTRY_CODES } from "@/lib/data/countries";
import {
  DEGREE_LEVELS,
  SCHOLARSHIP_FIELD_OPTIONS,
  STUDY_FIELDS,
} from "@/lib/data/fields";

export const ALL_FILTER = "all";
export const CATALOG_PAGE_SIZE = 12;
export const SCHOLARSHIP_PAGE_SIZES = [12, 24, 48] as const;
export const SCHOLARSHIP_SORTS = [
  "relevant",
  "recent",
  "deadline_asc",
  "deadline_desc",
  "funded",
  "name_asc",
  "name_desc",
] as const;
export const SCHOLARSHIP_DEADLINE_FILTERS = [
  "within_7",
  "within_30",
  "within_90",
  "none",
] as const;
export const SCHOLARSHIP_APPLICATION_STATUSES = [
  "open",
  "upcoming",
  "closed",
  "unconfirmed",
] as const;

export type SearchParamsInput = Record<string, string | string[] | undefined>;

export type UniversityFilters = {
  q: string;
  country: string;
  continent: string;
  institutionType: string;
  degree: string;
  field: string;
  page: number;
};

export type ScholarshipFilters = {
  q: string;
  hostCountries: string[];
  funding: FundingTypeValue[];
  degrees: string[];
  fields: string[];
  nationalities: string[];
  deadline: (typeof SCHOLARSHIP_DEADLINE_FILTERS)[number] | "";
  applicationStatus: (typeof SCHOLARSHIP_APPLICATION_STATUSES)[number] | "";
  coverage: FundingCoverageValue[];
  verifiedOnly: boolean;
  internationalOnly: boolean;
  sort: (typeof SCHOLARSHIP_SORTS)[number];
  pageSize: (typeof SCHOLARSHIP_PAGE_SIZES)[number];
  page: number;
};

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

const all = (value: string | string[] | undefined): string[] =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);

function boundedQuery(value: string): string {
  return value.trim().slice(0, 80);
}

function positivePage(value: string): number {
  const page = Number.parseInt(value, 10);
  return Number.isFinite(page) && page > 0 ? Math.min(page, 1000) : 1;
}

function degreeFilter(value: string): string {
  return DEGREE_LEVELS.some((degree) => degree.value === value)
    ? value
    : ALL_FILTER;
}

function fieldFilter(value: string): string {
  return SCHOLARSHIP_FIELD_OPTIONS.includes(value) ? value : ALL_FILTER;
}

function countryFilter(value: string): string {
  return (COUNTRY_CODES as readonly string[]).includes(value)
    ? value
    : ALL_FILTER;
}

function oneOf(values: readonly string[], value: string): string {
  return values.includes(value) ? value : ALL_FILTER;
}

export function parseUniversityFilters(
  searchParams: SearchParamsInput,
): UniversityFilters {
  return {
    q: boundedQuery(first(searchParams.q)),
    country: countryFilter(first(searchParams.country)),
    continent: oneOf(CONTINENTS, first(searchParams.continent)),
    institutionType: oneOf(
      INSTITUTION_TYPES,
      first(searchParams.institution_type),
    ),
    degree: degreeFilter(first(searchParams.degree)),
    field: fieldFilter(first(searchParams.field)),
    page: positivePage(first(searchParams.page)),
  };
}

const fundingFilterSchema = z.enum(FUNDING_TYPES);
const coverageFilterSchema = z.enum(FUNDING_COVERAGE);

export function parseScholarshipFilters(
  searchParams: SearchParamsInput,
): ScholarshipFilters {
  const pageSize = Number(first(searchParams.page_size));
  const validPageSize = (SCHOLARSHIP_PAGE_SIZES as readonly number[]).includes(
    pageSize,
  )
    ? (pageSize as ScholarshipFilters["pageSize"])
    : CATALOG_PAGE_SIZE;

  return {
    q: boundedQuery(first(searchParams.q)),
    hostCountries: all(searchParams.host_country)
      .map(countryFilter)
      .filter((value) => value !== ALL_FILTER),
    funding: all(searchParams.funding).filter(
      (value): value is FundingTypeValue =>
        fundingFilterSchema.safeParse(value).success,
    ),
    degrees: all(searchParams.degree)
      .map(degreeFilter)
      .filter((value) => value !== ALL_FILTER),
    fields: all(searchParams.field)
      .map(fieldFilter)
      .filter((value) => value !== ALL_FILTER),
    nationalities: all(searchParams.nationality)
      .map(countryFilter)
      .filter((value) => value !== ALL_FILTER),
    deadline: oneOf(
      SCHOLARSHIP_DEADLINE_FILTERS,
      first(searchParams.deadline),
    ).replace(ALL_FILTER, "") as ScholarshipFilters["deadline"],
    applicationStatus: oneOf(
      SCHOLARSHIP_APPLICATION_STATUSES,
      first(searchParams.status),
    ).replace(ALL_FILTER, "") as ScholarshipFilters["applicationStatus"],
    coverage: all(searchParams.coverage).filter(
      (value): value is FundingCoverageValue =>
        coverageFilterSchema.safeParse(value).success,
    ),
    verifiedOnly: first(searchParams.verified) === "true",
    internationalOnly: first(searchParams.international) === "true",
    sort:
      oneOf(SCHOLARSHIP_SORTS, first(searchParams.sort)) === ALL_FILTER
        ? "relevant"
        : (first(searchParams.sort) as ScholarshipFilters["sort"]),
    pageSize: validPageSize,
    page: positivePage(first(searchParams.page)),
  };
}

export function hasActiveUniversityFilters(
  filters: UniversityFilters,
): boolean {
  return (
    filters.q.length > 0 ||
    filters.country !== ALL_FILTER ||
    filters.continent !== ALL_FILTER ||
    filters.institutionType !== ALL_FILTER ||
    filters.degree !== ALL_FILTER ||
    filters.field !== ALL_FILTER
  );
}

export function hasActiveScholarshipFilters(
  filters: ScholarshipFilters,
): boolean {
  return (
    filters.q.length > 0 ||
    filters.hostCountries.length > 0 ||
    filters.funding.length > 0 ||
    filters.degrees.length > 0 ||
    filters.fields.length > 0 ||
    filters.nationalities.length > 0 ||
    Boolean(filters.deadline) ||
    Boolean(filters.applicationStatus) ||
    filters.coverage.length > 0 ||
    filters.verifiedOnly ||
    filters.internationalOnly
  );
}

function buildQuery(entries: [string, string | number | undefined][]): string {
  const params = new URLSearchParams();
  for (const [key, value] of entries) {
    if (value === undefined || value === "" || value === ALL_FILTER) continue;
    if (key === "page" && value === 1) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function universitySearchHref(
  filters: UniversityFilters,
  page = filters.page,
): string {
  return `/universities${buildQuery([
    ["q", filters.q],
    ["country", filters.country],
    ["continent", filters.continent],
    ["institution_type", filters.institutionType],
    ["degree", filters.degree],
    ["field", filters.field],
    ["page", page],
  ])}`;
}

export function scholarshipSearchHref(
  filters: ScholarshipFilters,
  page = filters.page,
  basePath = "/scholarships",
): string {
  const params = new URLSearchParams();
  const scalarEntries: [string, string | number | undefined][] = [
    ["q", filters.q],
    ["deadline", filters.deadline],
    ["status", filters.applicationStatus],
    ["verified", filters.verifiedOnly ? "true" : ""],
    ["international", filters.internationalOnly ? "true" : ""],
    ["sort", filters.sort === "relevant" ? "" : filters.sort],
    [
      "page_size",
      filters.pageSize === CATALOG_PAGE_SIZE ? "" : filters.pageSize,
    ],
    ["page", page],
  ];
  for (const [key, value] of scalarEntries) {
    if (
      value === undefined ||
      value === "" ||
      (key === "page" && value === 1)
    ) {
      continue;
    }
    params.set(key, String(value));
  }
  for (const value of filters.hostCountries)
    params.append("host_country", value);
  for (const value of filters.funding) params.append("funding", value);
  for (const value of filters.degrees) params.append("degree", value);
  for (const value of filters.fields) params.append("field", value);
  for (const value of filters.nationalities)
    params.append("nationality", value);
  for (const value of filters.coverage) params.append("coverage", value);
  const query = params.toString();
  return `${basePath}${query ? `?${query}` : ""}`;
}

export function dashboardScholarshipSearchHref(
  filters: ScholarshipFilters,
  page = filters.page,
): string {
  return scholarshipSearchHref(filters, page, "/dashboard/scholarships");
}

export function removeScholarshipFilterHref(
  filters: ScholarshipFilters,
  key: keyof ScholarshipFilters,
  value?: string,
  basePath = "/dashboard/scholarships",
): string {
  const next = { ...filters, page: 1 };
  if (key === "q") next.q = "";
  else if (key === "hostCountries") {
    next.hostCountries = next.hostCountries.filter((item) => item !== value);
  } else if (key === "funding") {
    next.funding = next.funding.filter((item) => item !== value);
  } else if (key === "degrees") {
    next.degrees = next.degrees.filter((item) => item !== value);
  } else if (key === "fields") {
    next.fields = next.fields.filter((item) => item !== value);
  } else if (key === "nationalities") {
    next.nationalities = next.nationalities.filter((item) => item !== value);
  } else if (key === "coverage") {
    next.coverage = next.coverage.filter((item) => item !== value);
  } else if (key === "deadline") next.deadline = "";
  else if (key === "applicationStatus") next.applicationStatus = "";
  else if (key === "verifiedOnly") next.verifiedOnly = false;
  else if (key === "internationalOnly") next.internationalOnly = false;
  return scholarshipSearchHref(next, 1, basePath);
}

export function isFundingType(value: string): value is FundingTypeValue {
  return (FUNDING_TYPES as readonly string[]).includes(value);
}

export { DEGREE_LEVELS, SCHOLARSHIP_FIELD_OPTIONS, STUDY_FIELDS };
