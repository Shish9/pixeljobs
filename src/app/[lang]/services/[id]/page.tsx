import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getFormatters } from "@/i18n/format-server";
import { getViewer } from "@/lib/auth";
import { getService, savedSet } from "@/lib/market";
import type { Tier } from "@/lib/taxonomy";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Card";
import { RequestForm } from "@/components/market/MarketForms";
import { pickMarketMessages } from "@/components/market/messages";
import { ServiceDetail } from "@/components/market/ServiceDetail";
import { SaveButton, money } from "@/components/market/parts";
import { memberSince, ratingsFor, reviewsAbout, serviceRatings } from "@/lib/trust";
import { ReviewList } from "@/components/trust/Rating";
import { ReportButton } from "@/components/trust/TrustForms";
import { pickTrustMessages } from "@/components/trust/messages";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) return {};
  const data = await getService(id);
  if (!data) return {};
  return { title: data.service.title, description: data.service.description.slice(0, 160) };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const [dict, fmt, data, viewer] = await Promise.all([getDictionary(lang), getFormatters(lang), getService(id), getViewer()]);
  if (!data) notFound();
  const { service, packages, owner } = data;
  const m = dict.market;
  const isOwner = viewer?.user.id === service.owner_id;
  const [savedIds, ratings, reviews, ownerRatings, since] = await Promise.all([
    savedSet(viewer?.user.id), serviceRatings([service.id]), reviewsAbout({ service: service.id }),
    ratingsFor([service.owner_id]), memberSince(service.owner_id),
  ]);
  const ownerRating = ownerRatings.get(service.owner_id);
  const saved = savedIds.has(`service:${service.id}`);
  const rating = ratings.get(service.id);
  const tm = viewer && !isOwner ? pickTrustMessages(dict) : undefined;
  const priceLabels = Object.fromEntries(packages.map((p) => [p.tier, money(fmt, p.price_minor, p.currency)]));

  const panel = isOwner ? (
    <div className="space-y-3">
      <Alert>{m.ownService}</Alert>
      <ButtonLink href={`/${lang}/dashboard/services/${service.id}`} variant="secondary" className="w-full">{m.editService}</ButtonLink>
    </div>
  ) : !viewer ? (
    <ButtonLink href={`/${lang}/sign-in?next=${encodeURIComponent(`/${lang}/services/${service.id}`)}`} className="w-full" size="lg">{m.signInToRequest}</ButtonLink>
  ) : !viewer.profile.is_client ? (
    <Alert>{m.enableClientToRequest}</Alert>
  ) : packages.length > 0 && service.status === "published" ? (
    <RequestForm locale={lang} m={pickMarketMessages(dict)} serviceId={service.id} tiers={packages.map((p) => p.tier as Tier)} priceLabels={priceLabels} />
  ) : (
    <p className="text-ink-subtle">{m.noPackages}</p>
  );

  return (
    <Container className="max-w-5xl py-8 sm:py-12">
      <ServiceDetail
        locale={lang}
        dict={dict}
        fmt={fmt}
        service={service}
        packages={packages}
        owner={owner}
        rating={rating}
        ownerRating={ownerRating}
        since={since}
        saveSlot={viewer && !isOwner ? <SaveButton locale={lang} itemType="service" itemId={service.id} saved={saved} label={m.save} savedLabel={m.unsave} /> : undefined}
        panel={panel}
        reviews={<ReviewList reviews={reviews} dict={dict} fmt={fmt} locale={lang} reportM={tm} viewerId={viewer?.user.id} />}
        report={tm ? <ReportButton locale={lang} m={tm} targetType="service" targetId={service.id} /> : undefined}
      />
    </Container>
  );
}
