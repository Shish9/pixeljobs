import { ALL_CITY_KEYS } from "@/lib/cities";

export type NavLink = { key: string; href: string; current: boolean };
export type CityLink = NavLink & { label: string };

/**
 * The main navigation: Jobs and Freelance, then every supported city from the city data.
 * City links open the Jobs list, or the Freelance list while the visitor is browsing Freelance.
 * A city that is the current filter is current instead of its side, so one place is highlighted.
 */
export function buildMainNav(input: {
  locale: string;
  pathname: string;
  city?: string;
  cityLabels: Record<string, string>;
}) {
  const { locale, pathname, cityLabels } = input;
  const under = (base: string) => pathname === `/${locale}/${base}` || pathname.startsWith(`/${locale}/${base}/`);
  const onJobs = under("jobs");
  const onFreelance = under("services") || under("projects");
  const city = input.city && ALL_CITY_KEYS.includes(input.city) ? input.city : undefined;
  const listBase = onFreelance ? "services" : "jobs";

  const sides: NavLink[] = [
    { key: "jobs", href: `/${locale}/jobs`, current: onJobs && !city },
    { key: "freelance", href: `/${locale}/services`, current: onFreelance && !city },
  ];
  const cities: CityLink[] = ALL_CITY_KEYS.map((key) => ({
    key,
    label: cityLabels[key] ?? key,
    href: `/${locale}/${listBase}?city=${key}`,
    current: (onJobs || onFreelance) && city === key,
  }));
  return { sides, cities };
}
