# Design (the redesign, direction A "Sentence, lapis")

Decided on issue #15 (direction A, variation A3), built under #32. Product decisions and their reasons stay on the wayfinder map (issue #1).

## Principles

- Text first. Ruled rows and columns, no cards, no gradients, no emojis.
- **No photographs, no image slots, no stock pictures, no invented figures.** A picture appears only where a member uploaded one (an avatar, a Service cover, a portfolio item). A list never shows a placeholder picture. This is a decision, not a gap: real photography is listed under "Not built, by decision" in `known-limitations.md`.
- **Counts only at 10 or more** (`COUNT_MIN` in `src/lib/counts.ts`, one place). Below that a number reads like an empty shop, so the page shows none. Applies to column headings, results lines and totals.
- Honest states: a failed read says so ("This list could not be loaded", Try again) and is never shown as "none yet". An empty list says why (a city, a filter, or nothing published).
- Right-to-left first. Arabic-script text is set larger. The Latin wordmark `pixeljobs` is kept in every language.
- Mobile first (390, 768, 1280). Tap targets 44px or more, visible focus ring, skip link, reduced motion respected.

## Tokens (`src/app/globals.css`)

Two layers. Raw values `--pj-*` (one set per theme) and Tailwind names `--color-*` built on them in `@theme inline`. Components use the names (`bg-paper`, `text-ink`, `bg-brand-600`) and never a colour literal.

- **One accent token**, `--pj-accent`: lapis `#2440b0` in light, `#9aaeff` in dark. Every brand shade is mixed from it, so changing the accent later is a one-line change per theme. Each mixed shade has a hex fallback (`--pj-fb-*`) for browsers without `color-mix`.
- Neutrals: paper, surface, sunken, line, field, ink, ink-muted, ink-subtle. Status colours: success, warning, danger.
- Type scale: `text-h1` (2.5rem, tight leading) and `text-h2`. Headlines use the display stack. Page headings step down on a phone and wrap (`break-words`) so a long word cannot overflow.
- Fonts: Archivo (Latin, variable width axis), Vazirmatn for Arabic-script text, Noto Kufi Arabic 800 for Arabic-script headlines. The Arabic fonts are not preloaded: they download only on a page that contains Arabic-script characters.
- Contrast is measured, not assumed: `tests/unit/tokens.test.ts` checks text at 4.5:1 and control borders at 3:1 in both themes, and that the two dark token sets stay identical.

## Light / Dark (`src/lib/theme.ts`, `ThemeToggle`)

- Nothing saved: the site follows the device (`prefers-color-scheme`), including with JavaScript off (the CSS has a dark set for that case).
- A visitor's choice is kept in this browser's `localStorage` (key `pj-theme`) and wins over the device. It is a presentation setting, not an account setting, so it does not follow a member to another browser.
- No flash: `themeInitScript` runs in `<head>` before first paint and sets `data-theme`, `color-scheme` and the browser's address-bar colour (`theme-color`), which the toggle updates too.
- `tests/unit/theme.test.ts` covers the rule; `tests/e2e/theme.spec.ts` covers the toggle, memory, no flash and axe in both modes.

## Navigation and shell (`src/components/layout`, `src/lib/main-nav.ts`)

Jobs and Freelance have equal weight in the header, the home page and search. The header carries the language menu, the theme toggle, sign in / join (or the user menu) and a city strip that scrolls on a phone. The footer is the big wordmark plus links, contact and the policy pages. Layout tests: `tests/e2e/shell.spec.ts`.

## Home and search

- Home is two ruled columns, Jobs and Freelance, of equal weight, built from `src/lib/home-rows.ts` (so a column with 1 or 40 items, or a failed read, keeps its shape) plus the "I need ... in [city]" sentence.
- **Search side parameter.** `/search?side=all|jobs|freelance` (`src/lib/search-side.ts`). Anything unknown, repeated or missing means `all`. `jobs` searches only Jobs; `freelance` searches Services and Projects. The home sentence and the search page share it, so a link can be shared.

## Lists and pages

- **Jobs** list and page (#37): ruled rows (title, employer, city, type, pay or "Pay not stated", category, posted date, source label), a facts list, an actions panel that is first on a phone and beside the text on a desktop. Report, Save, source label and expiry are kept.
- **Services** list, Service page and Freelancer profile (#38): ruled text rows with no thumbnails, honest empty and failed states, and on a phone the request panel directly after the packages. Trust details, the payment note and the guided request are unchanged.
- Row building is pure code (`src/lib/job-list.ts`, `src/lib/service-list.ts`) with unit tests; the components are layout only.

## Layout tests

Each redesigned page family has a fixture spec (`home-layout`, `jobs-layout`, `services-layout`): the real components rendered with fixture rows (90-character titles, "Pay not stated", Arabic-only names, 1 or 40 items, failed and empty states), styled with the built CSS, checked in English, Arabic and Sorani, light and dark, at 390 and 1280 for overflow, axe and tap-target size. They publish nothing.

## Copy status

English is final. New Arabic and Sorani strings are drafts for the owner; Badini falls back to English until reviewed. The list of every draft, and the one open question on Sorani sentence order, is `docs/needs-owner-review.md`.

## Not redesigned yet

The dashboard, messages, the post-a-Job and Service forms, settings and the admin area still use the earlier look. They work and pass the same checks; they are proposed as separate tickets after this pull request.
