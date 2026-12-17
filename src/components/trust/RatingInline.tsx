import type { Dictionary } from "@/i18n/dictionaries/en";
import { interpolate } from "@/i18n/translate";
import type { Rating } from "@/lib/trust";

type Fmt = { number: (n: number, o?: Intl.NumberFormatOptions) => string; date: (d: string) => string };

const one = { minimumFractionDigits: 1, maximumFractionDigits: 1 };

/** "★ 4.8 (12)" with a full sentence for screen readers. Renders nothing without reviews unless `showEmpty`. */
export function RatingInline({ rating, dict, fmt, showEmpty = false }: { rating: Rating | null | undefined; dict: Dictionary; fmt: Fmt; showEmpty?: boolean }) {
  const tr = dict.trust;
  if (!rating || rating.count === 0) return showEmpty ? <span className="text-sm text-ink-subtle">{tr.noRating}</span> : null;
  const avg = fmt.number(rating.avg, one);
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span aria-hidden="true" className="text-accent-600">★</span>
      <span aria-hidden="true" className="font-bold">{avg}</span>
      <span aria-hidden="true" className="text-ink-subtle">({fmt.number(rating.count)})</span>
      <span className="sr-only">{interpolate(tr.ratingOutOf, { avg })} · {interpolate(tr.reviewsCount, { count: fmt.number(rating.count) })}</span>
    </span>
  );
}
