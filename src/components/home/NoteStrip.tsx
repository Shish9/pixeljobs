import type { Dictionary } from "@/i18n/dictionaries/en";

/** Three plain statements about how the site works. Each one states only a rule the app really applies. */
export function NoteStrip({ dict, num }: { dict: Dictionary; num: (n: number) => string }) {
  const h = dict.home;
  const items = [
    { h: h.note1h, p: h.note1 },
    { h: h.note2h, p: h.note2 },
    { h: h.note3h, p: h.note3 },
  ];
  return (
    <section aria-labelledby="home-note" className="border-y-2 border-ink bg-sunken">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 id="home-note" className="text-sm font-bold tracking-wider uppercase rtl:text-base rtl:tracking-normal">{h.noteTitle}</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
          {items.map((it, i) => (
            <li key={it.h} className="flex gap-4">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center bg-ink font-extrabold text-paper">{num(i + 1)}</span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold">{it.h}</h3>
                <p className="mt-1 leading-relaxed text-ink-muted">{it.p}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
