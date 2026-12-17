import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en";
import { jobRow, serviceRow } from "@/lib/home-rows";

const fmt = { number: (n: number) => String(n), money: (n: number, c: string) => `${n} ${c}` };
const job = { slug: "a-job", job_title: "Accountant", company_name: "Zagros Trading", job_type: "Full-time", city: "erbil", salary_min_iqd: 500000, salary_max_iqd: 900000 };

describe("home Job rows", () => {
  it("shows title, employer, city, type and the salary range", () => {
    const r = jobRow(en, fmt, "en", job);
    expect(r).toMatchObject({ href: "/en/jobs/a-job", title: "Accountant", who: "Zagros Trading", hasPay: true });
    expect(r.meta).toEqual(["Erbil", expect.any(String)]);
    expect(r.pay).toContain("500000");
  });
  it("says 'Pay not stated' when a Job lists no salary, and does not invent one", () => {
    const r = jobRow(en, fmt, "en", { ...job, salary_min_iqd: null, salary_max_iqd: null });
    expect(r.pay).toBe("Pay not stated");
    expect(r.hasPay).toBe(false);
  });
  it("keeps a 90-character title and an Arabic-only employer exactly as written", () => {
    const title = "x".repeat(90);
    const r = jobRow(en, fmt, "ar", { ...job, job_title: title, company_name: "شركة زاگروس للتجارة" });
    expect(r.title).toBe(title);
    expect(r.who).toBe("شركة زاگروس للتجارة");
    expect(r.href).toBe("/ar/jobs/a-job");
  });
  it("leaves out an unknown city instead of printing a key", () => {
    expect(jobRow(en, fmt, "en", { ...job, city: null }).meta).toHaveLength(1);
    expect(jobRow(en, fmt, "en", { ...job, city: "atlantis" }).meta).toHaveLength(1);
  });
});

describe("home Service rows", () => {
  const svc = { id: "s1", title: "Logo design", city: "duhok", owner: { display_name: "Rezan" }, fromPrice: 50000, currency: "IQD" } as never;
  it("shows a from-price and never a delivery time", () => {
    const r = serviceRow(en, fmt, "en", svc);
    expect(r.from).toBe("from 50000 IQD");
    expect(Object.keys(r).join()).not.toMatch(/day|deliver/i);
  });
  it("shows no price when there is no package, and no freelancer name when unknown", () => {
    const r = serviceRow(en, fmt, "en", { ...(svc as object), fromPrice: null, owner: null } as never);
    expect(r.from).toBeNull();
    expect(r.who).toBe("");
  });
});
