import { describe, expect, it } from "vitest";
import { SEARCH_SIDES, readSide } from "@/lib/search-side";

describe("search side", () => {
  it("accepts exactly the three sides", () => {
    expect([...SEARCH_SIDES]).toEqual(["all", "jobs", "freelance"]);
    for (const s of SEARCH_SIDES) expect(readSide(s)).toBe(s);
  });
  it("falls back to all for anything else", () => {
    for (const v of [undefined, null, "", "Jobs", "JOBS", "services", "jobs,freelance", ["jobs"], ["jobs", "freelance"], 1, {}, "all "]) {
      expect(readSide(v)).toBe("all");
    }
  });
});
