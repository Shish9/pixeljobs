# PixelJobs redesign, round 3 (throwaway prototype)

For issues #15 and #32. This is direction A, which the owner chose, plus three parts of B: the city navigation, the "how this works" note strip and the top settings bar. Plain HTML, CSS and a little JS. Nothing is saved or sent. **Never merge this branch.**

## How to open it (Windows, no install)

1. Download https://github.com/Shish9/pixeljobs/archive/refs/heads/prototype/issue-15-v3.zip
2. Unzip it, open `prototype\issue-15-v3` and double-click `index.html`.

The fonts need an internet connection. Without one, the pages still work in system fonts. To force a language or theme, add `?lang=ar`, `?lang=ckb` or `?theme=dark` to the address.

## The three home pages

| | Idea | Who would like it, and why |
|---|---|---|
| **A1 Headline, red (recommended)** | The promise is the page: one huge headline in your language with the other two languages quietly under it, then search, then Jobs and Freelance side by side. | First-time visitors who arrive from a WhatsApp link. They need to know in two seconds what this is, in their own script. |
| A2 Two doors, teal | The headline shrinks to one line, and the two sides become two giant words, JOBS and FREELANCE, that are the navigation. | Returning Members who already know the site and want to pick a side with one thumb. Teal reads calmer than red for people wary of "urgent" ads. |
| A3 Sentence, lapis | The search is written as a sentence you complete, "I'm looking for ___ in ___", so the form itself is the headline. | People less used to web forms, because a sentence is easier to fill in than labelled boxes. Lapis is the blue of Mesopotamian glazed brick: local, and trusted without looking like a bank. |

**Why A1:** it is the most direct improvement on the direction the owner already chose. It works in all three scripts without special cases: A3's sentence needs a different word order in each language, and A2's giant words get long in Sorani. Red keeps the round 2 identity, and it passes contrast in both themes. If red still feels aggressive after testing, A2's teal tokens can be dropped straight into A1.

## Screens (in `screenshots/`)

- `var-A{1,2,3}-home-{en,ar}-{light,dark}-{390,1280}.png`: the three variations.
- `rec-{home,search,job,service,profile}-{en,ar,ckb}-{light,dark}-{390,1280}.png`: the recommended set.
- `stress-*`: real-shaped sample content (en light, ar dark, ckb light, at 390 and 1280):
  - S1–S3, `job.html?case=long`: a 90-character Job title, an Employer name only in Arabic, pay not stated, no description.
  - S4, `job.html?case=sorani`: a title that exists only in Sorani, with a zero-width non-joiner inside a word.
  - S5: a Service with no reviews.
  - S6: a city with 0 Jobs (Kirkuk).
  - S7: a home column with 40 Jobs next to a column with 1 Service, and the list of 40.
  - States: search focus, no results, failed search, offline.
- `type-specimen-*`: the fonts, the Sorani letter check, the Badini draft, Naskh compared with Vazirmatn, and the wordmark.

Phone shots are at 2x pixel density, desktop at 1x. The PNGs are reduced to 64 colours to keep the repo light.

## Fonts and licences

All three are free under the **SIL Open Font License 1.1** and served by Google Fonts. The Arabic-script files use `unicode-range`, so they download only on pages that contain Arabic script; an English home page loads Archivo only.

| Use | Font | Licence |
|---|---|---|
| Latin headlines and text | Archivo (variable: width 75–100, weight 400–900) | OFL 1.1 |
| Arabic-script headlines | Noto Kufi Arabic 800 | OFL 1.1 |
| Arabic-script text | Vazirmatn 400–700 | OFL 1.1 |

**Why this pair.** I chose Noto Kufi Arabic for headlines and Vazirmatn for text because they are the only free faces that passed both of my tests. The first test was coverage: in Chromium, I measured each Sorani letter (ڕ ڵ ۆ ێ ە ڤ گ چ پ ژ) in about twenty Arabic fonts.
- Cairo, Tajawal, Almarai, Readex Pro and several other popular faces failed: they are missing letters and fall back to another font halfway through a word.
- Kufam has the letters, but draws ە like an Arabic ه, which changes how Kurdish words read.

The second test was matching Archivo. Archivo is a tall, condensed grotesque. Noto Kufi at 800 has the same squared, upright, heavy colour, so an Arabic headline sits at the same weight as an English one. Vazirmatn was designed for Persian, so it has the Kurdish letters. Its open shapes and even strokes also stay readable at 15–17 px on cheap phone screens, where Naskh's thin strokes blur.

Arabic-script text is set larger than Latin to reach the same visual weight:
- body: 17.5 px with a line height of 1.85, against 16 px with 1.55 for Latin;
- headlines: a taller line height, so the dots and marks are not clipped.

**Conflict with spec #32:** #32 says "keep the fonts already bundled", which are Plus Jakarta Sans and Noto Naskh Arabic. This prototype replaces both. Before this goes into the app, the owner needs to decide whether to keep the bundled fonts or adopt these. All three can be self-hosted through `next/font/google` at no cost.

## Wordmark

`brand/wordmark.svg`, `wordmark-ckb.svg`, `wordmark-ar.svg` and `favicon.svg`.
- The letters are drawn as outlines, so the mark never depends on a font loading.
- In "pixeljobs", the dots of the i and j are replaced by two accent squares: the "pixels".
- The mark is readable at 24 px. It follows the theme through `currentColor`-style tokens, and the favicon has its own light and dark colours.
- On the page, it is small in the header and large in the footer. Arabic and Sorani pages also show a lockup in the local script under the footer mark.
- The Arabic-script spellings **بكسل جوبز** (Arabic) and **پیکسڵ جۆبز** (Sorani) are my proposal, not a decision.

## Colour tokens and contrast (WCAG 2.1, measured)

The neutral tokens are the same for all three variations. Only the accent changes.

| Token | Light | Dark |
|---|---|---|
| `--bg` | #ffffff | #0d0d0c |
| `--ink` | #0b0b0b | #f2f2ee |
| `--muted` | #55554f | #adada6 |
| `--soft` (note strip, selected rows) | #f1f1ed | #1b1b19 |
| `--hair` (dividers, not text) | #d9d9d4 | #2e2e2b |
| A1 `--acc` / `--acc-text` | #b3122e / #b3122e | #c41733 / #ff8595 |
| A2 `--acc` / `--acc-text` | #00706c | #3cc4bd (button text #0d0d0c) |
| A3 `--acc` / `--acc-text` | #2440b0 | #9aaeff (button text #0d0d0c) |

| Pair | Light | Dark |
|---|---|---|
| ink on bg | 19.68 | 17.33 |
| muted on bg | 7.50 | 8.62 |
| ink on soft | 17.38 | 15.37 |
| muted on soft | 6.63 | 7.64 |
| A1 button text on accent | 6.90 | 5.97 |
| A1 accent text on bg | 6.90 | 8.37 |
| A1 accent text on soft | 6.09 | 7.43 |
| A2 button text on accent | 5.94 | 9.10 |
| A2 accent text on bg | 5.94 | 9.10 |
| A2 accent text on soft | 5.25 | 8.07 |
| A3 button text on accent | 8.62 | 9.14 |
| A3 accent text on bg | 8.62 | 9.14 |
| A3 accent text on soft | 7.62 | 8.11 |

Every text pair is at least 4.5:1, so all of them pass.
- The focus ring has two colours: an ink outline with a yellow #ffd400 halo. The ink part gives 19.7:1 in light mode, and the yellow gives 13.6:1 in dark mode.
- There is a skip link on every page.
- `prefers-reduced-motion` turns off transitions.
- Tap targets are at least 44 px. This was checked by script on every screen, except the A1/A2/A3 switch in the prototype bar, which is not part of the design.
- axe-core (WCAG 2 A/AA plus best practice) found 0 violations on 11 pages × 3 languages × 2 themes.

## What is placeholder

- Every person, business, Job, Service, price, phone number and date is a sample.
- Every figure with a dashed underline is a sample figure, and screen readers announce it as "(sample)".
- Counts beside the Jobs and Freelance headings appear only at 10 or more. The threshold is set in one place (`COUNT_MIN` in `shared/core.js`). Below it, no count is shown at all.
- Search result counts are counts of what matched, so they show at any size, but never at 0.
- Sign in, Post a Job, Offer a Service, Apply, Call and Report only show a "prototype" message.
- The Badini text appears only on the type specimen and is marked as a draft.

## What I would change after testing with real people

- If people read the red as "warning" or "sale", move A1 to teal, which is already built as A2's tokens.
- If people skip the side switch (All / Jobs / Freelance), default it from the page they came from and make the city the first field.
- If the line "Read by PixelJobs staff before it was published" makes people think PixelJobs vouches for the Employer, reword it to say what staff actually check.
- If WhatsApp is not the first thing people expect on a Job, test "Call" first.
- If the Arabic or Sorani headline feels translated rather than written, have a native copywriter write it fresh.

## What I am unsure about

- **The brand name in Arabic script.** Should it be spelled out (بكسل جوبز / پیکسڵ جۆبز) or always kept in Latin? This is the owner's call.
- **Badini.** I do not read Badini well enough to ship it. The sample is a draft for checking glyphs only.
- **Fonts against spec #32** (see above).
- **A3's Sorani sentence order** ("دەگەڕێم بۆ ... لە ..."). It reads correctly to me, but a native speaker should confirm it sounds natural.
- **"Pay not stated."** Should Jobs without pay be allowed at all, or should the posting form require a range?
- **Service delivery days** ("Delivered in 5 days") are the Freelancer's own estimate in a package, not a promise from PixelJobs. A tester should confirm people read them that way.

## Test with real people (Erbil, Duhok, Baghdad)

Show the phone screenshots in the person's own language. Ask these questions, and write down their words, not your summary.

1. **First look:** "What is this website for? Who is it for?" (Do they get both sides, Jobs and Freelance, without help?)
2. **First click:** "You want work this week. Where would you tap first?" Then: "You need someone to design a logo. Where now?"
3. **Trust:** "Would you send your phone number to this Employer? What on this page makes you trust it, or not?" (Point to the staff note and the "Before you apply" box only after they answer.)
4. **Money:** "Who do you pay here, and when? What happens if the Freelancer doesn't deliver?" (Checks that "payment is between the two parties" is understood, and that nobody assumes PixelJobs holds the money.)
5. **What feels foreign:** "Is there anything here that feels like it was made for another country, or translated badly? Any word you would say differently?"

## The three weakest things I still see

1. **The 1280 home has dead space under a short column.** With 1 Service beside 40 Jobs, the Freelance column ends early and leaves a large empty area. A real site would fill it with something useful, such as a "How to offer a Service" note, but I did not want to invent content.
2. **The Job page's "Before you apply" band is heavy.** It is solid ink in light mode and a light panel in dark mode, which is right for safety but makes the page feel like it ends in a warning. It may need to be quieter, or moved into the apply box.
3. **The city row in the header scrolls sideways on phones and cuts off the last city.** That is deliberate, to show there is more, but some people will not discover the scroll. A "Cities" sheet behind one button may test better.

## Files

- `index.html`: the overview, with links to every screen.
- `home-1.html`, `home-2.html`, `home-3.html`, `search.html`, `job.html`, `service.html`, `profile.html`, `list.html`, `type.html`.
- `shared/`:
  - `style.css`: mobile first, breakpoints at 700 and 1000;
  - `core.js`: dictionaries and the page shell;
  - `views.js`: the pages;
  - `data.js`: sample content, kept separate from everything else;
  - `request.js`: the Service request steps.
- `brand/`: the wordmark and favicon SVGs, plus `brand.js`, which inlines them so pages work when opened straight from disk.
