import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Check, Clock, RefreshCw } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate, translate } from "@/i18n/translate";
import type { Tables } from "@/lib/database.types";
import type { PublicPerson } from "@/lib/market";
import { mediaUrl } from "@/lib/taxonomy";
import { RatingInline } from "@/components/trust/RatingInline";
import { Person, StatusBadge, money, statusTone } from "@/components/market/atoms";

type Fmt = Parameters<typeof money>[0] & { number: (n: number, o?: Intl.NumberFormatOptions) => string; date: (d: string) => string };
type Rating = { count: number; avg: number } | null | undefined;

/**
 * One Service. The words and the facts are the same as before the redesign; only the order changed.
 * On a phone the request panel follows the packages (so a visitor meets the choice right after the price),
 * and the questions and Reviews come after it. On a wide screen the panel sits beside the text.
 * The page supplies the interactive parts (Save, request form, Reviews, Report) as slots.
 */
export function ServiceDetail({
  locale, dict, fmt, service, packages, owner, rating, ownerRating, since, saveSlot, panel, reviews, report,
}: {
  locale: Locale;
  dict: Dictionary;
  fmt: Fmt;
  service: Pick<Tables<"services">, "id" | "title" | "category" | "city" | "languages" | "status" | "description" | "requirements" | "cover_path" | "faqs">;
  packages: Pick<Tables<"service_packages">, "tier" | "title" | "price_minor" | "currency" | "delivery_days" | "revisions" | "deliverables">[];
  owner: PublicPerson | null;
  rating: Rating;
  ownerRating: Rating;
  since: string | null | undefined;
  saveSlot?: ReactNode;
  panel: ReactNode;
  reviews: ReactNode;
  report?: ReactNode;
}) {
  const m = dict.market;
  // Only a cover the Freelancer uploaded is shown. There is never a placeholder picture.
  const cover = mediaUrl(service.cover_path);
  const faqs = Array.isArray(service.faqs) ? (service.faqs as { q: string; a: string }[]) : [];
  const langs = service.languages.map((l) => translate(dict, `market.lang_${l}`)).join(", ");
  const where = [service.city && translate(dict, `cities.${service.city}`), langs].filter(Boolean).join(" · ");
  const h2 = "border-b border-ink pb-2 text-xl font-extrabold";

  return (
    <>
      <Link href={`/${locale}/services`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-subtle hover:text-ink">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" /> {m.servicesTitle}
      </Link>

      <div className="mt-2 grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_340px]" data-service-page>
        <article className="min-w-0" dir="auto">
          <p className="text-sm font-semibold text-ink-subtle rtl:text-base">{translate(dict, `categories.${service.category}`)}</p>
          <h1 className="mt-2 text-h1 font-extrabold tracking-tight break-words rtl:tracking-normal">{service.title}</h1>
          {service.status !== "published" && (
            <div className="mt-3"><StatusBadge tone={statusTone(service.status)}>{translate(dict, `market.status_${service.status}`)}</StatusBadge></div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-line py-4">
            <Person person={owner} fallback="?" />
            <div className="min-w-0 flex-1 basis-48">
              <p className="flex flex-wrap items-center gap-x-3 font-bold"><bdi className="break-words">{owner?.display_name ?? "—"}</bdi> <RatingInline rating={rating} dict={dict} fmt={fmt} /></p>
              {where && <p className="text-sm break-words text-ink-subtle">{where}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {owner?.username && (
                <Link className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4" href={`/${locale}/u/${owner.username}`}>{m.viewProfile}</Link>
              )}
              {saveSlot}
            </div>
          </div>

          <section className="mt-6 border-b border-line pb-5" aria-labelledby="trust-facts">
            <h2 id="trust-facts" className="text-base font-extrabold">{m.trustTitle}</h2>
            <ul className="mt-2 space-y-1 text-sm text-ink-muted rtl:text-base">
              {since && <li>{interpolate(m.trustMemberSince, { date: fmt.date(since) })}</li>}
              <li>
                {ownerRating && ownerRating.count > 0
                  ? <>{interpolate(m.trustReviewed, { count: fmt.number(ownerRating.count) })} · <RatingInline rating={ownerRating} dict={dict} fmt={fmt} /></>
                  : m.trustNoReviews}
              </li>
              {service.languages.length > 0 && <li>{m.trustLanguages}: {langs}</li>}
            </ul>
          </section>

          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- user upload from Supabase storage
            <img src={cover} alt="" className="mt-6 aspect-[16/9] w-full rounded-md border border-line object-cover" />
          )}

          <section className="mt-8">
            <h2 className="text-xl font-extrabold">{m.aboutService}</h2>
            <p className="mt-3 text-lg leading-relaxed break-words whitespace-pre-line text-ink-muted">{service.description}</p>
          </section>
          {service.requirements && (
            <section className="mt-8">
              <h2 className="text-xl font-extrabold">{m.requirementsTitle}</h2>
              <p className="mt-3 leading-relaxed break-words whitespace-pre-line text-ink-muted">{service.requirements}</p>
            </section>
          )}

          <section className="mt-10" aria-labelledby="pkgs">
            <h2 id="pkgs" className={h2}>{m.packagesTitle}</h2>
            {packages.length === 0 ? (
              <p className="py-4 text-ink-subtle">{m.noPackages}</p>
            ) : (
              <div className="grid md:grid-cols-3">
                {packages.map((p, i) => (
                  <div key={p.tier} className={`min-w-0 py-5 ${i > 0 ? "border-t border-line md:border-t-0 md:border-s md:ps-5" : ""} ${i < packages.length - 1 ? "md:pe-5" : ""}`}>
                    <p className="text-sm font-bold text-ink-subtle">{translate(dict, `market.tier_${p.tier}`)}</p>
                    <p className="mt-1 text-lg font-bold break-words">{p.title}</p>
                    <p className="mt-2 inline-block bg-accent-200 px-1.5 text-xl font-extrabold">{money(fmt, p.price_minor, p.currency)}</p>
                    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-subtle">
                      <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" />{interpolate(m.deliveryIn, { days: fmt.number(p.delivery_days) })}</span>
                      <span className="inline-flex items-center gap-1"><RefreshCw className="size-3.5" aria-hidden="true" />{interpolate(m.revisionsN, { n: fmt.number(p.revisions) })}</span>
                    </p>
                    {p.deliverables.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-sm">
                        {p.deliverables.map((d) => (
                          <li key={d} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" /><span className="min-w-0 break-words">{d}</span></li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>

        {/* On a phone this comes right after the packages; on a wide screen it sits in the second column beside the text. */}
        <aside className="mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start lg:sticky lg:top-24" aria-label={m.requestPanelLabel}>
          <div className="border border-ink bg-surface p-5" data-service-panel>{panel}</div>
          <p className="mt-3 bg-accent-100 p-4 text-sm leading-relaxed text-accent-800 rtl:text-base">{m.paymentNote} {m.paymentGuaranteeNote}</p>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2" dir="auto">
          {faqs.length > 0 && (
            <section className="mt-10" aria-labelledby="faqs">
              <h2 id="faqs" className={h2}>{m.faqsTitle}</h2>
              <dl>
                {faqs.map((f) => (
                  <div key={f.q} className="border-b border-line py-4">
                    <dt className="font-bold break-words">{f.q}</dt>
                    <dd className="mt-1 break-words text-ink-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section className="mt-10" aria-labelledby="reviews">
            <h2 id="reviews" className="flex items-baseline justify-between border-b border-ink pb-2 text-xl font-extrabold">
              <span>{dict.trust.reviewsTitle}</span>
              <RatingInline rating={rating} dict={dict} fmt={fmt} />
            </h2>
            <div className="mt-2">{reviews}</div>
          </section>
          {report && <div className="mt-6">{report}</div>}
        </div>
      </div>
    </>
  );
}

