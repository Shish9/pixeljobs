import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/i18n/translate";
import { Wordmark } from "@/components/brand/Wordmark";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}/jobs`, label: dict.nav.jobs },
    { href: `/${locale}/services`, label: dict.market.servicesTitle },
    { href: `/${locale}/projects`, label: dict.market.projectsTitle },
    { href: `/${locale}/dashboard/jobs/new`, label: dict.jobs.newJob },
    { href: `/${locale}/sign-up`, label: dict.nav.join },
  ];
  return (
    <footer className="mt-24 w-full border-t-2 border-ink">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="py-10">
          <Link href={`/${locale}`} className="block w-full max-w-3xl rounded-sm" aria-label={`PixelJobs — ${dict.nav.home}`}>
            <Wordmark className="h-auto w-full text-ink" />
          </Link>
        </div>
        <div className="grid gap-8 border-t border-line py-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-2">
            <p className="max-w-sm text-ink-muted">{dict.footer.tagline}</p>
            <p className="text-sm text-ink-subtle">{dict.footer.paymentsNote}</p>
          </div>
          <nav aria-label={dict.footer.links}>
            <ul className="space-y-1">
              {links.map((l) => (
                <li key={l.href}><Link className="inline-flex min-h-11 items-center hover:underline" href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2">
            <p className="font-bold">{dict.footer.contact}</p>
            {/* Email intentionally omitted until ownership of pixeljobs.co is confirmed (see docs/known-limitations.md). */}
            <p>
              <a className="inline-flex min-h-11 items-center hover:underline" href="https://wa.me/9647504508359" rel="noopener noreferrer" target="_blank">WhatsApp</a>
              {" · "}
              <a className="inline-flex min-h-11 items-center hover:underline" href="https://instagram.com/pixeljobs.co" rel="noopener noreferrer" target="_blank">Instagram</a>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-line py-4 text-sm text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>{interpolate(dict.footer.rights, { year: new Date().getFullYear() })} · {dict.footer.built}</p>
          <nav aria-label={dict.trust.legalNav}>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {(["guidelines", "terms", "privacy", "safety"] as const).map((k) => (
                <li key={k}><Link className="inline-flex min-h-11 items-center hover:text-ink hover:underline" href={`/${locale}/${k}`}>{dict.trust[k]}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
