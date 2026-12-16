import { describe, expect, it } from "vitest";
import { COUNT_MIN, visibleCount } from "@/lib/counts";

describe("counts on headings", () => {
  it("has one threshold, and it is 10", () => {
    expect(COUNT_MIN).toBe(10);
  });
  it("hides a count below the threshold", () => {
    for (const n of [0, 1, 3, 9]) expect(visibleCount(n)).toBeNull();
  });
  it("shows a count at or above the threshold", () => {
    expect(visibleCount(10)).toBe(10);
    expect(visibleCount(340)).toBe(340);
  });
  it("never shows an unknown or broken number", () => {
    for (const n of [null, undefined, Number.NaN, Number.POSITIVE_INFINITY, -5]) expect(visibleCount(n as number)).toBeNull();
  });
});
