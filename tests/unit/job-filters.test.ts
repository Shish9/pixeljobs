import { describe, expect, it } from "vitest";
import { jobFiltersFromSearchParams, jobFiltersToQuery } from "@/lib/job-filters";

describe("Jobs list filters (#22)", () => {
  it("reads city, category and employment type from the URL", () => {
    expect(jobFiltersFromSearchParams({ city: "duhok", category: "business", type: "Part-time" })).toEqual({
      city: "duhok", category: "business", type: "Part-time",
    });
  });

  it("drops anything that is not on the lists, so a shared link can't inject a value", () => {
    expect(jobFiltersFromSearchParams({ city: "atlantis", category: "x", type: "Forever" })).toEqual({});
    expect(jobFiltersFromSearchParams({ city: "duhok,erbil" })).toEqual({});
    expect(jobFiltersFromSearchParams({ city: ["duhok", "erbil"] })).toEqual({});
    expect(jobFiltersFromSearchParams({ city: "'; drop table jobs; --" })).toEqual({});
  });

  it("treats empty and missing values as no filter", () => {
    expect(jobFiltersFromSearchParams({})).toEqual({});
    expect(jobFiltersFromSearchParams({ city: "", category: "", type: "" })).toEqual({});
  });

  it("builds the same shareable query string back", () => {
    expect(jobFiltersToQuery({ city: "duhok", type: "Part-time" })).toBe("city=duhok&type=Part-time");
    expect(jobFiltersToQuery({})).toBe("");
  });
});
