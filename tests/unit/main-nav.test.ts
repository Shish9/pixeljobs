import { describe, expect, it } from "vitest";
import { CITY_GROUPS } from "@/lib/cities";
import { buildMainNav } from "@/lib/main-nav";

const cityLabels = Object.fromEntries([...CITY_GROUPS.kurdistan, ...CITY_GROUPS.iraq].map((k) => [k, `L-${k}`]));
const nav = (pathname: string, city?: string) =>
  buildMainNav({ locale: "en", pathname, city, cityLabels });

describe("main navigation", () => {
  it("lists Jobs and Freelance first, then every supported city in data order", () => {
    const n = nav("/en");
    expect(n.sides.map((s) => s.key)).toEqual(["jobs", "freelance"]);
    expect(n.cities.map((c) => c.key)).toEqual([...CITY_GROUPS.kurdistan, ...CITY_GROUPS.iraq]);
    expect(n.cities.map((c) => c.label)).toEqual(n.cities.map((c) => `L-${c.key}`));
  });

  it("points the sides at the lists and the cities at filtered Jobs by default", () => {
    const n = nav("/en");
    expect(n.sides.map((s) => s.href)).toEqual(["/en/jobs", "/en/services"]);
    expect(n.cities[0]?.href).toBe("/en/jobs?city=erbil");
  });

  it("scopes the city links to the Freelance list while browsing Freelance", () => {
    for (const p of ["/en/services", "/en/projects", "/en/services/abc"]) {
      expect(nav(p).cities[0]?.href).toBe("/en/services?city=erbil");
    }
    expect(nav("/en/jobs").cities[0]?.href).toBe("/en/jobs?city=erbil");
  });

  it("marks the current side, and the current city, but never both on a city page", () => {
    expect(nav("/en/jobs").sides.map((s) => s.current)).toEqual([true, false]);
    expect(nav("/en/services/x").sides.map((s) => s.current)).toEqual([false, true]);
    expect(nav("/en/projects").sides.map((s) => s.current)).toEqual([false, true]);
    expect(nav("/en").sides.some((s) => s.current)).toBe(false);
    const c = nav("/en/jobs", "basra");
    expect(c.cities.filter((x) => x.current).map((x) => x.key)).toEqual(["basra"]);
    expect(c.sides.some((s) => s.current)).toBe(false);
  });

  it("ignores an unknown city and keeps the locale in every link", () => {
    expect(nav("/en/jobs", "atlantis").cities.some((c) => c.current)).toBe(false);
    const ar = buildMainNav({ locale: "ar", pathname: "/ar/jobs", cityLabels });
    expect([...ar.sides, ...ar.cities].every((l) => l.href.startsWith("/ar/"))).toBe(true);
  });
});
