import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  CatalogBenchmarkPanel,
  hasCatalogBenchmarkData,
} from "@/components/catalog/catalog-benchmark-panel";
import type { CatalogBenchmarks } from "@/lib/catalog/benchmarks";

const benchmarks: CatalogBenchmarks = {
  tuition: [
    {
      currency: "EUR",
      period: "per academic year",
      averageMinor: 277_100,
      sampleSize: 1,
      sourceUrl: "https://example.edu/tuition",
      sourceTitle: "Tuition fees",
      verifiedAt: "2026-11-12",
    },
  ],
  annualTuition: [],
  fundingMix: [{ value: "FULLY_FUNDED", count: 1 }],
  scholarshipRecords: 1,
  scholarshipSource: null,
  languages: [{ value: "English", count: 1 }],
  languageRecords: 1,
  intakeMonths: [],
  intakeRecords: 0,
  averageDurationMonths: null,
  durationRecords: 0,
  programRecords: 1,
  programSource: null,
};

describe("university catalog benchmark panel", () => {
  it("omits catalog-wide tuition when used on a university detail page", () => {
    const html = renderToStaticMarkup(
      createElement(CatalogBenchmarkPanel, {
        benchmarks,
        variant: "full",
        showTuition: false,
      }),
    );

    expect(html).not.toContain("Tuition averages");
    expect(html).not.toContain("2,771");
    expect(html).toContain("Scholarship funding mix");
  });

  it("does not render a panel when tuition is the only benchmark hidden", () => {
    expect(
      hasCatalogBenchmarkData(
        {
          ...benchmarks,
          fundingMix: [],
          languages: [],
          languageRecords: 0,
        },
        false,
      ),
    ).toBe(false);
  });
});
