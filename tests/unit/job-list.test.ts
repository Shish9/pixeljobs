import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en";
import { emptyCopy, jobListRow, resultsLine } from "@/lib/job-list";

const fmt = { number: (n: number) => String(n), date: (d: string) => `d:${d.slice(0, 10)}` };
const job = {
  slug: "a-job", job_title: "Accountant", company_name: "Zagros Trading", job_type: "Full-time", city: "erbil", category: "business",
  salary_min_iqd: 500000, salary_max_iqd: 900000, published_date: "2026-12-01T00:00:00Z", source_name: null,
};

describe("Jobs list rows", () => {
  it("carries employer, city, type, pay, category and the posted date", () => {
    const r = jobListRow(en, fmt, "en", job);
    expect(r).toMatchObject({ href: "/en/jobs/a-job", title: "Accountant", who: "Zagros Trading", hasPay: true, sourceName: null });
    expect(r.where[0]).toBe("Erbil");
    expect(r.pay).toContain("500000");
    expect(r.posted).toBe("Posted d:2026-12-01");
    expect(r.category).toBe(en.categories.business);
  });
  it("says 'Pay not stated' and never invents a figure", () => {
    const r = jobListRow(en, fmt, "en", { ...job, salary_min_iqd: null, salary_max_iqd: null });
    expect(r.pay).toBe("Pay not stated");
    expect(r.hasPay).toBe(false);
  });
  it("keeps the source name so the list can show where a Job came from", () => {
    expect(jobListRow(en, fmt, "en", { ...job, source_name: "Kurdistan Jobs Group" }).sourceName).toBe("Kurdistan Jobs Group");
  });
  it("leaves out an unknown city or category instead of printing a key", () => {
    const r = jobListRow(en, fmt, "en", { ...job, city: "atlantis", category: null });
    expect(r.where).toHaveLength(1);
    expect(r.category).toBeNull();
  });
  it("keeps a 90-character title and an Arabic-only employer exactly as written", () => {
    const r = jobListRow(en, fmt, "ar", { ...job, job_title: "x".repeat(90), company_name: "شركة زاگروس" });
    expect(r.title).toHaveLength(90);
    expect(r.who).toBe("شركة زاگروس");
    expect(r.href).toBe("/ar/jobs/a-job");
  });
});

describe("results line", () => {
  it("shows a count only at 10 or more", () => {
    expect(resultsLine(en, fmt, 9)).toBeNull();
    expect(resultsLine(en, fmt, 0)).toBeNull();
    expect(resultsLine(en, fmt, 10)).toBe("10 jobs");
    expect(resultsLine(en, fmt, 200)).toBe("200 jobs");
  });
});

describe("empty states", () => {
  it("names the city when only a city is chosen", () => {
    expect(emptyCopy(en, { city: "kirkuk" }).title).toBe("No Jobs in Kirkuk yet");
  });
  it("says the filters match nothing when more than a city is chosen", () => {
    expect(emptyCopy(en, { city: "kirkuk", type: "Contract" }).title).toBe("No Jobs match these filters yet");
    expect(emptyCopy(en, { category: "business" }).title).toBe("No Jobs match these filters yet");
  });
  it("uses the plain message when nothing is filtered, and always gives a way forward", () => {
    expect(emptyCopy(en, {}).title).toBe(en.jobs.empty);
    expect(emptyCopy(en, {}).help.length).toBeGreaterThan(0);
  });
});
