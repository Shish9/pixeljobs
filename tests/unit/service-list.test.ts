import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en";
import { serviceEmptyCopy, serviceListRow, serviceResultsLine } from "@/lib/service-list";

const fmt = {
  number: (n: number, o?: Intl.NumberFormatOptions) => (o?.minimumFractionDigits ? n.toFixed(o.minimumFractionDigits) : String(n)),
  date: (d: string) => d,
  money: (n: number, c: "IQD" | "USD") => `${c} ${n}`,
};
const service = {
  id: "11111111-1111-4111-8111-111111111111", title: "Logo design", category: "design", city: "erbil",
  owner: { display_name: "Dilan Ahmed" }, fromPrice: 50000, currency: "IQD", fastestDays: 3, rating: { avg: 4.5, count: 6 },
};

describe("Services list rows", () => {
  it("carries who, where, category, from-price, rating and delivery days", () => {
    const r = serviceListRow(en, fmt, "en", service);
    expect(r).toMatchObject({ href: `/en/services/${service.id}`, title: "Logo design", who: "Dilan Ahmed", hasPrice: true });
    expect(r.where).toEqual(["Erbil"]);
    expect(r.category).toBe(en.categories.design);
    expect(r.price).toBe("from IQD 50000");
    expect(r.days).toBe("3-day delivery");
    expect(r.rating).toEqual({ text: "4.5 (6)", label: "Rated 4.5 out of 5" });
  });
  it("shows no rating until a Review exists, and never a made-up price", () => {
    const r = serviceListRow(en, fmt, "en", { ...service, rating: null, fromPrice: null, fastestDays: null });
    expect(r.rating).toBeNull();
    expect(r.days).toBeNull();
    expect(r.hasPrice).toBe(false);
    expect(r.price).toBe(en.market.priceNotListed);
  });
  it("leaves out an unknown city and keeps an Arabic-only name and a 90-character title as written", () => {
    const r = serviceListRow(en, fmt, "ar", { ...service, city: null, title: "x".repeat(90), owner: { display_name: "ديلان" } });
    expect(r.where).toEqual([]);
    expect(r.title).toHaveLength(90);
    expect(r.who).toBe("ديلان");
    expect(r.href.startsWith("/ar/")).toBe(true);
  });
  it("names a missing owner with a dash instead of the word undefined", () => {
    expect(serviceListRow(en, fmt, "en", { ...service, owner: null }).who).toBe("—");
  });
});

describe("Services results line", () => {
  it("hides small counts and shows 10 or more", () => {
    expect(serviceResultsLine(en, fmt, 9)).toBeNull();
    expect(serviceResultsLine(en, fmt, 10)).toBe("Results: 10");
  });
});

describe("Services empty copy", () => {
  it("is honest about an empty marketplace versus empty filters", () => {
    expect(serviceEmptyCopy(en, false)).toBe(en.market.noServicesYet);
    expect(serviceEmptyCopy(en, true)).toBe(en.market.noServices);
  });
});
