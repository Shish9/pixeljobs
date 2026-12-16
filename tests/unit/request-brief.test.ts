import { describe, expect, it } from "vitest";
import { guidedRequestSchema } from "@/lib/validation";
import { composeRequestMessage } from "@/lib/request-brief";

const SERVICE = "6f1c1c1e-7c0a-4c58-9a57-0d1f3c9a1b11";
const base = { serviceId: SERVICE, tier: "standard", message: "I need a bilingual logo for a new cafe in Ankawa." };
const labels = { deadline: "Deadline", budget: "Budget" };

describe("guided Service request input", () => {
  it("accepts the need alone, as the old single-field form did", () => {
    const r = guidedRequestSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ deadline: null, budget: null });
  });
  it("keeps the old rules for the need text", () => {
    expect(guidedRequestSchema.safeParse({ ...base, message: "too short" }).success).toBe(false);
    expect(guidedRequestSchema.safeParse({ ...base, message: "x".repeat(1501) }).success).toBe(false);
    expect(guidedRequestSchema.safeParse({ ...base, tier: "platinum" }).success).toBe(false);
  });
  it("reads an IQD budget typed with Arabic-Indic digits", () => {
    const r = guidedRequestSchema.safeParse({ ...base, budget: "٢٥٠٬٠٠٠" });
    expect(r.success && r.data.budget).toBe(250000);
  });
  it("rejects a junk or negative budget", () => {
    expect(guidedRequestSchema.safeParse({ ...base, budget: "abc" }).success).toBe(false);
    expect(guidedRequestSchema.safeParse({ ...base, budget: "-5" }).success).toBe(false);
  });
  it("accepts a future deadline, rejects a past or impossible one", () => {
    const future = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    expect(guidedRequestSchema.safeParse({ ...base, deadline: future }).success).toBe(true);
    expect(guidedRequestSchema.safeParse({ ...base, deadline: "2020-01-01" }).success).toBe(false);
    expect(guidedRequestSchema.safeParse({ ...base, deadline: "2030-02-31" }).success).toBe(false);
    expect(guidedRequestSchema.safeParse({ ...base, deadline: "tomorrow" }).success).toBe(false);
  });
  it("treats empty optional fields as not given", () => {
    const r = guidedRequestSchema.safeParse({ ...base, deadline: "", budget: "" });
    expect(r.success && r.data.deadline).toBe(null);
    expect(r.success && r.data.budget).toBe(null);
  });
});

describe("composeRequestMessage", () => {
  it("returns the need unchanged when nothing else was given", () => {
    expect(composeRequestMessage({ need: "Hello there friend", deadline: null, budget: null }, labels)).toBe("Hello there friend");
  });
  it("appends only what was given, with no invented values", () => {
    const m = composeRequestMessage({ need: "Logo", deadline: "2030-05-01", budget: null }, labels);
    expect(m).toBe("Logo\n\nDeadline: 2030-05-01");
    expect(m).not.toMatch(/Budget/);
  });
  it("writes the budget in IQD with grouping", () => {
    const m = composeRequestMessage({ need: "Logo", deadline: null, budget: 250000 }, labels);
    expect(m).toBe("Logo\n\nBudget: 250,000 IQD");
  });
  it("stays within the 2000 character message limit at the maximum need length", () => {
    const m = composeRequestMessage({ need: "x".repeat(1500), deadline: "2030-05-01", budget: 999999999999 }, labels);
    expect(m.length).toBeLessThanOrEqual(2000);
  });
});
