"use client";

import { useEffect, useRef } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  ALL_FILTER,
  hasActiveScholarshipFilters,
  hasActiveUniversityFilters,
  SCHOLARSHIP_APPLICATION_STATUSES,
  SCHOLARSHIP_DEADLINE_FILTERS,
  SCHOLARSHIP_PAGE_SIZES,
  SCHOLARSHIP_SORTS,
  type ScholarshipFilters,
  type UniversityFilters,
} from "@/lib/catalog/filters";
import {
  CONTINENTS,
  FUNDING_COVERAGE,
  FUNDING_COVERAGE_LABELS,
  FUNDING_LABELS,
  FUNDING_TYPES,
  INSTITUTION_TYPES,
} from "@/lib/catalog/constants";
import { COUNTRY_OPTIONS, countryName } from "@/lib/data/countries";
import {
  DEGREE_LEVELS,
  SCHOLARSHIP_FIELD_OPTIONS,
  STUDY_FIELDS,
} from "@/lib/data/fields";

/**
 * Search filters are a plain GET form so results work without JavaScript and
 * every filtered view has a shareable, indexable URL.
 */

const fieldOptions = [
  { value: ALL_FILTER, label: "All fields" },
  ...STUDY_FIELDS.map((field) => ({ value: field, label: field })),
];

const degreeOptions = [
  { value: ALL_FILTER, label: "All degree levels" },
  ...DEGREE_LEVELS.map((degree) => ({
    value: degree.value,
    label: degree.label,
  })),
];

function FilterShell({
  action,
  children,
  active,
  clearHref,
  label,
}: {
  action: string;
  children: React.ReactNode;
  active: boolean;
  clearHref: string;
  label: string;
}) {
  return (
    <form
      action={action}
      method="get"
      role="search"
      aria-label={label}
      className="surface-card space-y-4 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <SlidersHorizontal
          aria-hidden="true"
          className="text-muted-foreground size-4"
        />
        <h2 className="text-[13px] font-semibold">Filters</h2>
        {active ? (
          <Link
            href={clearHref}
            className="text-muted-foreground hover:text-foreground ml-auto inline-flex items-center gap-1 text-[12px]"
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear all
          </Link>
        ) : null}
      </div>
      {children}
    </form>
  );
}

function SearchInput({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="catalog-q">Search</Label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          id="catalog-q"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="University, city, or program"
          className="pl-9"
        />
      </div>
    </div>
  );
}

function FilterSelect({
  id,
  name,
  label,
  value,
  options,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select id={id} name={name} defaultValue={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

function MultiFilter({
  name,
  label,
  options,
  selected,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  selected: readonly string[];
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-[12px] font-medium">{label}</legend>
      <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="text-muted-foreground flex cursor-pointer items-center gap-2 text-[12px]"
          >
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={selected.includes(option.value)}
              className="accent-primary size-3.5 rounded"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function NativeSelect({
  id,
  name,
  label,
  value,
  options,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select id={id} name={name} defaultValue={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

export function UniversityFiltersForm({
  filters,
  countries,
}: {
  filters: UniversityFilters;
  countries: string[];
}) {
  return (
    <FilterShell
      action="/universities"
      active={hasActiveUniversityFilters(filters)}
      clearHref="/universities"
      label="Filter universities"
    >
      <SearchInput defaultValue={filters.q} />
      <FilterSelect
        id="university-country"
        name="country"
        label="Country"
        value={filters.country}
        options={[
          { value: ALL_FILTER, label: "All countries" },
          ...countries.map((code) => ({
            value: code,
            label: countryName(code),
          })),
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <FilterSelect
          id="university-degree"
          name="degree"
          label="Degree"
          value={filters.degree}
          options={degreeOptions}
        />
        <FilterSelect
          id="university-field"
          name="field"
          label="Field"
          value={filters.field}
          options={fieldOptions}
        />
        <FilterSelect
          id="university-continent"
          name="continent"
          label="Continent"
          value={filters.continent}
          options={[
            { value: ALL_FILTER, label: "All continents" },
            ...CONTINENTS.map((value) => ({ value, label: value })),
          ]}
        />
        <FilterSelect
          id="university-institution-type"
          name="institution_type"
          label="Institution type"
          value={filters.institutionType}
          options={[
            { value: ALL_FILTER, label: "All institution types" },
            ...INSTITUTION_TYPES.map((value) => ({ value, label: value })),
          ]}
        />
      </div>
      <Button type="submit" size="sm" className="w-full">
        Show results
      </Button>
    </FilterShell>
  );
}

export function ScholarshipFiltersForm({
  filters,
  hostCountries,
  action = "/scholarships",
  clearHref = "/scholarships",
}: {
  filters: ScholarshipFilters;
  hostCountries: string[];
  action?: string;
  clearHref?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const queryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const query = queryRef.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const form = formRef.current;
    const submitAfterPause = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => formRef.current?.requestSubmit(), 400);
    };
    query?.addEventListener("input", submitAfterPause);
    form?.addEventListener("change", submitAfterPause);
    return () => {
      query?.removeEventListener("input", submitAfterPause);
      form?.removeEventListener("change", submitAfterPause);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const deadlineLabels: Record<string, string> = {
    within_7: "Closing within 7 days",
    within_30: "Closing within 30 days",
    within_90: "Closing within 90 days",
    none: "No confirmed deadline",
  };
  const statusLabels: Record<string, string> = {
    open: "Currently open",
    upcoming: "Upcoming",
    closed: "Closed",
    unconfirmed: "Not confirmed",
  };
  const sortLabels: Record<string, string> = {
    relevant: "Most relevant",
    recent: "Recently added",
    deadline_asc: "Deadline (nearest first)",
    deadline_desc: "Deadline (farthest first)",
    funded: "Fully funded first",
    name_asc: "Alphabetical (A–Z)",
    name_desc: "Alphabetical (Z–A)",
  };

  return (
    <form
      ref={formRef}
      action={action}
      method="get"
      role="search"
      aria-label="Filter scholarships"
      className="surface-card space-y-4 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <SlidersHorizontal
          aria-hidden="true"
          className="text-muted-foreground size-4"
        />
        <h2 className="text-[13px] font-semibold">Scholarship filters</h2>
        {hasActiveScholarshipFilters(filters) ? (
          <Link
            href={clearHref}
            className="text-muted-foreground hover:text-foreground ml-auto inline-flex items-center gap-1 text-[12px]"
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear all
          </Link>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="catalog-q">Search scholarships</Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            ref={queryRef}
            id="catalog-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder="Name, provider, university, field…"
            className="pr-10 pl-9"
          />
          {filters.q ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                if (!queryRef.current || !formRef.current) return;
                queryRef.current.value = "";
                formRef.current.requestSubmit();
              }}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
        <p className="text-muted-foreground text-[11px]">
          Results update as you type.
        </p>
      </div>

      <NativeSelect
        id="scholarship-sort"
        name="sort"
        label="Sort by"
        value={filters.sort}
        options={SCHOLARSHIP_SORTS.map((sort) => ({
          value: sort,
          label: sortLabels[sort],
        }))}
      />
      <NativeSelect
        id="scholarship-page-size"
        name="page_size"
        label="Results per page"
        value={String(filters.pageSize)}
        options={SCHOLARSHIP_PAGE_SIZES.map((size) => ({
          value: String(size),
          label: String(size),
        }))}
      />

      <div className="border-border space-y-4 border-t pt-4">
        <MultiFilter
          name="host_country"
          label="Host country"
          options={hostCountries.map((code) => ({
            value: code,
            label: countryName(code),
          }))}
          selected={filters.hostCountries}
        />
        <MultiFilter
          name="funding"
          label="Funding type"
          options={FUNDING_TYPES.map((type) => ({
            value: type,
            label: FUNDING_LABELS[type],
          }))}
          selected={filters.funding}
        />
        <MultiFilter
          name="degree"
          label="Degree level"
          options={DEGREE_LEVELS.map((degree) => ({
            value: degree.value,
            label: degree.label,
          }))}
          selected={filters.degrees}
        />
        <MultiFilter
          name="field"
          label="Academic field"
          options={SCHOLARSHIP_FIELD_OPTIONS.map((field) => ({
            value: field,
            label: field,
          }))}
          selected={filters.fields}
        />
        <MultiFilter
          name="nationality"
          label="Eligible nationality"
          options={COUNTRY_OPTIONS}
          selected={filters.nationalities}
        />
        <p className="text-muted-foreground text-[11px] leading-5">
          Unknown eligibility is excluded. A match reflects only documented
          scope and is not a guarantee of qualification.
        </p>
      </div>

      <details className="border-border border-t pt-4">
        <summary className="cursor-pointer text-[12.5px] font-semibold">
          Advanced filters
        </summary>
        <div className="mt-4 space-y-4">
          <NativeSelect
            id="scholarship-deadline"
            name="deadline"
            label="Application deadline"
            value={filters.deadline}
            options={[
              { value: "", label: "Any deadline" },
              ...SCHOLARSHIP_DEADLINE_FILTERS.map((item) => ({
                value: item,
                label: deadlineLabels[item],
              })),
            ]}
          />
          <NativeSelect
            id="scholarship-status"
            name="status"
            label="Application status"
            value={filters.applicationStatus}
            options={[
              { value: "", label: "Any status" },
              ...SCHOLARSHIP_APPLICATION_STATUSES.map((item) => ({
                value: item,
                label: statusLabels[item],
              })),
            ]}
          />
          <MultiFilter
            name="coverage"
            label="Confirmed funding coverage"
            options={FUNDING_COVERAGE.map((item) => ({
              value: item,
              label: FUNDING_COVERAGE_LABELS[item],
            }))}
            selected={filters.coverage}
          />
          <label className="text-muted-foreground flex items-center gap-2 text-[12px]">
            <input
              type="checkbox"
              name="verified"
              value="true"
              defaultChecked={filters.verifiedOnly}
              className="accent-primary size-3.5 rounded"
            />
            Verified records only
          </label>
          <label className="text-muted-foreground flex items-center gap-2 text-[12px]">
            <input
              type="checkbox"
              name="international"
              value="true"
              defaultChecked={filters.internationalOnly}
              className="accent-primary size-3.5 rounded"
            />
            Accepting international students (documented)
          </label>
        </div>
      </details>

      <Button type="submit" size="sm" className="w-full">
        Apply filters
      </Button>
    </form>
  );
}
