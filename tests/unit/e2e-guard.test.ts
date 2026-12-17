import { describe, expect, it } from "vitest";
import { LIVE_PROJECT_REF, isSignedInRun, refuseDeclaredTarget } from "../e2e/global-setup";

describe("signed-in test guard", () => {
  it("refuses the live project, in any spelling of its URL", () => {
    expect(refuseDeclaredTarget(`https://${LIVE_PROJECT_REF}.supabase.co`)).toMatch(/LIVE/);
    expect(refuseDeclaredTarget(`https://${LIVE_PROJECT_REF}.supabase.co/`)).toMatch(/LIVE/);
    expect(refuseDeclaredTarget(`HTTPS://x.supabase.co/?a=${LIVE_PROJECT_REF}`)).toMatch(/LIVE/);
  });
  it("refuses a missing, malformed or non-Supabase URL", () => {
    expect(refuseDeclaredTarget(undefined)).toMatch(/not set/);
    expect(refuseDeclaredTarget("")).toMatch(/not set/);
    expect(refuseDeclaredTarget("nonsense")).toMatch(/not a valid/);
    expect(refuseDeclaredTarget("https://example.com")).toMatch(/not a Supabase/);
  });
  it("allows another Supabase project", () => {
    expect(refuseDeclaredTarget("https://gpvmlucqzdnbezazqswt.supabase.co")).toBeNull();
  });
  it("knows when a run is signed in", () => {
    expect(isSignedInRun({})).toBe(false);
    expect(isSignedInRun({ E2E_PASSWORD: "x" })).toBe(true);
    expect(isSignedInRun({ E2E_ADMIN_EMAIL: "a@example.test" })).toBe(true);
    expect(isSignedInRun({ E2E_SUPABASE_URL: "https://a.supabase.co" })).toBe(false);
  });
});
