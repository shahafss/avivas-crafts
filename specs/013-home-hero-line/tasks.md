# Tasks: New home page hero (one search line and a button)

**Input**: Design documents from `specs/013-home-hero-line/`

**Prerequisites**:
- plan.md
- spec.md (approved 2026-12-03, with Clarifications Q1, Q2)
- research.md (D1–D7)
- data-model.md (no data changes)
- contracts/home-hero.md
- quickstart.md

**Rules for every task** (constitution, project `CLAUDE.md`):
- This branch carries 012's uncommitted work (Rubik, page titles, about block). Do not undo or
  rewrite any 012 change; touch only what a task names.
- No `style` attributes in markup (CSP). Logical CSS only (`pnpm check:css`, lint): never
  `left`/`right`, `ml-`/`mr-`, `text-left`/`text-right`. The top-left place on computers in both
  languages uses `inset-inline-start` plus a `.hero-copy:dir(rtl)` swap to `inset-inline-end`
  (research D1).
- Every visible string comes from both `src/i18n/messages/he.json` and `en.json`.
- Exact values are in `contracts/home-hero.md`; do not round or "improve" them.
- Run commands with timeouts; no watch mode or dev servers that do not exit.
- E2E: run `pnpm build` after code changes and before Playwright (the test server runs the last
  build); then one spec file and one project at a time; the full run is left to CI. Test data
  changed by SQL is restored in `finally`.
- No git commits.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US3 from spec.md

---

## Phase 1: Setup

No setup: no new dependency, no new file in `src/`.

---

## Phase 2: Foundational (blocks every story)

- [X] T001 Add the hero texts to both message files, under `shop.home.hero` beside the existing
  `alt`: `title` = "בובות ויצירות סרוגות בעבודת יד" / "Handmade crocheted dolls and more" and
  `button` = "לכל היצירות" / "See all pieces", in `src/i18n/messages/he.json` and
  `src/i18n/messages/en.json` (contracts/home-hero.md "Messages"; research D4). Keep `alt` as is.

**Checkpoint**: `pnpm typecheck` passes (the message types pick up the keys).

---

## Phase 3: User Story 1 - A first-time visitor sees at once what the shop sells (P1) 🎯 MVP

**Goal**: the hero shows the new line as the page's only `h1`, centred at the bottom on phones and
top left from 640 px in both languages, with no dark bottom band and only a soft shadow behind
the copy.

**Independent Test**: `/he` and `/en` at 375 and 1280 px show the line in the agreed place as the
only `h1`, with no bottom band.

### Implementation

- [X] T002 [US1] In `src/app/globals.css` (the "Home photo sections" block): (a) remove the
  `.scrim-band-bottom::after` rule, the `.scrim-band` base `background` and the `.scrim-band::after`
  base rule (only the bottom band used them), keeping `.scrim-band-top` and its gradient exactly as
  they are, and **keeping `.scrim-band { position: relative; }`** (the photo is `absolute inset-0`;
  the top strip paints above it only because it is positioned); (b) remove `--scrim-large` from `:root` (nothing else uses it; check with a search over
  `src/`); (c) add `.hero-copy` per contracts/home-hero.md "Look" and research D1, D2: phone
  defaults (in the grid flow, centred, `padding-block-end: 24px`, `padding-inline: 16px`, flex
  column, `align-items: center`, `text-align: center`, gap 12px, `isolation: isolate`,
  `position: relative`, `justify-self: center` so the box and its shadow hug the text on every
  phone width (owner decision), `--hero-shadow: 0.5`); a `::before` with `content: ''`, `position:
  absolute`, `inset-block: -16px`, `inset-inline: 4px`, `z-index: -1`, `background: rgb(0 0 0 /
  var(--hero-shadow))`, `filter: blur(18px)`, `border-radius: 40px`, `pointer-events: none`; and
  from `@media (min-width: 40rem)`: `position: absolute`, **`grid-row: auto; align-self: auto; justify-self: auto`**
  (mandatory: the hero is a grid, and an absolute child that keeps `row-start-3` takes row 3 as its
  containing block, so `top` and `max-inline-size` would resolve against the bottom row; this
  unlayered rule beats the Tailwind utilities), `inset-block-start: calc(var(--header-h)
  + 18px)`, `inset-inline-start: 40px`, `max-inline-size: calc(100% - 80px)`, `padding: 0`,
  `align-items: start`, `text-align: start`, gap 14px, `--hero-shadow: 0.3`, and `::before` with
  `inset-block: -14px`, `inset-inline: -26px`; plus `.hero-copy:dir(rtl)` inside the same media
  query: `inset-inline-start: auto`, `inset-inline-end: 40px`, `align-items: end`, `text-align:
  end`; and the hero button's focus ring: `[data-hero] .hero-copy :focus-visible { outline-color:
  var(--color-ink); }` placed after the `[data-on-photo] :focus-visible` rule (owner decision; the
  banners keep white). **Superseded by T014 (2026-12-03): the ink rule is removed; the hero button
  takes the white ring.** Update the block's comments (they still describe the bottom band). `pnpm check:css` must
  pass.
- [X] T003 [US1] Rewrite `src/components/shop/HomeHero.tsx` per contracts/home-hero.md "Props"
  and "Markup": props `title`, `button`, `href`, `alt` (strings; remove `name` and the
  whole `@/lib/i18n-fallback` import, `fallbackAttrs` and `Picked`); keep the `section` attributes, `HomePhoto` and the top strip as they
  are, and add `overflow-clip` to the section's classes (so the copy's blurred shadow never spills
  onto the section below on phones; nothing in the hero needs to overflow); replace the bottom band
  with `<div className="hero-copy row-start-3 self-end" data-testid="home-hero-copy">` (the 640 px
  rule in T002 resets `grid-row` and `align-self`; do not rely on Tailwind for that) holding `<h1 id="home-hero-title" className="text-[20px] leading-[1.2] font-semibold
  text-balance text-on-photo sm:text-[34px] [overflow-wrap:anywhere]">` and `<LinkButton
  href={href} variant="soft" data-testid="home-hero-button">`. Rewrite the doc comment
  (storefront.md §7.28, research D1–D4). No physical utilities.
- [X] T004 [US1] In `src/app/[locale]/(shop)/page.tsx`, pass `title={home('hero.title')}`,
  `button={home('hero.button')}`, `href={shop}` and the existing `alt` to `HomeHero`; remove the
  `name` prop and any import that becomes unused (keep `settings`: the structured data uses it).
- [X] T005 [P] [US1] In `tests/unit/design-tokens.test.ts`, remove the `--scrim-large` check
  (the token is gone); keep the `--scrim-text` and `.scrim-band-top` checks unchanged.
- [X] T006 [P] [US1] In `tests/unit/seo-wording.test.ts`, add a test per language that
  `shop.home.hero.title` contains "בובות", "סרוגות" and "בעבודת יד" (he) / "Handmade", "crocheted"
  and "dolls" (en), and does not contain the shop's seed name (spec SC-002, FR-001).
- [X] T007 [US1] Update the hero tests in `tests/e2e/home.spec.ts` (research D6):
  (a) "sections in order, one h1 (the shop name)": rename; the single `h1` has the text of
  `shop.home.hero.title` (use the file's `message()` helper) and lies in `home-hero`; then, with
  `setShopName('Some Other Name')` (restored in `finally`), the hero's `innerText` does not contain
  the name, the header logo's accessible name and the footer still show it (FR-003, US1
  scenario 4);
  (b) the weight check: the hero `h1` is `'600'` (the band sentence check stays `'300'`); rename
  that test if its name still says the hero is thin;
  (c) replace "the hero shop name is centred …" with a position test: at 375 px, both languages,
  `text-align` of the `h1` is `center`, the `h1` text midpoint (Range) is within 2 px of the
  hero's midpoint, and the **button's** bottom (`home-hero-button`) is 24 ± 2 px above the hero's
  bottom (the copy box itself ends at the hero's bottom: the 24 px is its padding); first-screen
  check (SC-001): at 375×667 and at 1280×720, both languages, at scroll 0, the button's bottom is
  at or above the viewport height; at 640, 1280 and
  1920 px, both languages, the copy box's left edge is 40 ± 1 px from the hero's left edge, its top
  is `--header-h` + 18 ± 2 px below the hero's top (resolve `--header-h` the way the header test
  does), the `h1` text's left edge (Range) is within 2 px of the copy's left edge, and the button's
  left edge matches it within 2 px and lies below the `h1`;
  (d) replace "text over the hero sits inside scrim bands …": the hero holds exactly one
  `[class*="scrim-band"]` element and it is `.scrim-band-top`; the copy box is narrower than the hero at 500 px
  (the shadow hugs the text; owner decision); the copy's `::before` background is
  `rgba(0, 0, 0, 0.5)` at 375 px and `rgba(0, 0, 0, 0.3)` at 1280 px and its `filter` contains
  `blur`; keep the two banner checks (no dark layer, copy box in the reading-start half) exactly as
  they are; drop the 60-character shop-name loop from this test and remove `bandReport` if nothing
  else uses it;
  (e) "no sideways scroll at 320 px …": keep the scroll check; check the copy box (not a shop-name
  h1) lies inside the hero; drop the shop-name loop here too. Leave the header tests that use a
  60-character shop name unchanged; also check at 375 px that the section after the hero is not
  darkened by the shadow: the hero's computed `overflow` is `clip` (or `hidden`);
  (f) "at scroll 0 the hero has no paragraph, the h1 is the shop name, and the header ends within
  the top band strong stop" (around line 1485, `chromium-mobile`): rename (drop "the h1 is the shop
  name"), assert the hero `h1` has the text of `shop.home.hero.title`, keep the "no `<p>` in the
  hero" check and every top-strip and header check unchanged;
  (g) afterwards remove any helper nothing uses any more (`bandReport`, `longShopName`, `shopName`,
  `setShopName`), or lint fails `pnpm verify`.

**Checkpoint** (end of Batch 2, see "Implementation strategy"): `pnpm build`, then
`tests/e2e/home.spec.ts` on `chromium-desktop` and on `chromium-mobile` pass. Batch 1's checkpoint
is `pnpm verify` only.

---

## Phase 4: User Story 2 - A visitor goes straight to all the pieces (P1)

**Goal**: the button under the line leads to "All pieces" in the same language, by touch and
keyboard, with a visible focus ring.

**Independent Test**: the button on `/he` and `/en` opens `/{locale}/shop`.

- [X] T008 [US2] Add a test to `tests/e2e/home.spec.ts`, both languages: `home-hero-button` has the
  text of `shop.home.hero.button`, its `href` is `/{locale}/shop`, its box is at least 44 px tall,
  clicking it opens `/{locale}/shop`; and, back on `/{locale}`, after reaching it with Tab its
  computed `outline-color` is the `ink` colour (`rgb(6, 20, 6)`; **superseded by T014: white,
  `rgb(255, 255, 255)`**) and `outline-style` is not `none`, and
  pressing `Enter` opens `/{locale}/shop` (US2 scenario 2).

**Checkpoint**: `tests/e2e/home.spec.ts` passes on `chromium-desktop`.

---

## Phase 5: User Story 3 - Text on the photo stays easy to read (P2)

**Goal**: the white line reaches at least 3:1 against the brightest photo point under it at every
width, measured on the real photo.

**Independent Test**: the contrast test passes at 320, 375, 640, 900, 1280, 1440 and 1920 px in
both languages.

- [X] T009 [US3] Add the contrast test to `tests/e2e/home.spec.ts` (research D5), skipped unless
  `testInfo.project.name === 'chromium-desktop'`, one test per language with
  `test.setTimeout(180_000)` (14 page loads would pass the 60 s default): for each language and width (320, 375, 640, 900,
  1280, 1440, 1920; height 900), open `/{locale}`, wait for `document.fonts.ready` (the Rubik swap
  changes the `h1` box) and until the hero `img` (`currentSrc` set,
  `complete`, `naturalWidth > 0`) has loaded and `await img.decode()` has resolved, set the `h1`'s `style.color = 'transparent'` and
  `style.textShadow = 'none'` from `page.evaluate` (no `<style>` tag: CSP), screenshot the `h1`'s
  box (`locator.screenshot()`), decode it with `sharp(...).raw()`, take the largest relative
  luminance L of any pixel (sRGB to linear per WCAG), compute `1.05 / (L + 0.05)`, attach the
  value per width and language to the report (`testInfo.attach`), and assert it is at least 3. If
  it fails at any width, stop and report the values; do not change the shadow strength (owner
  decision).

  **Amended 2026-12-04 (owner accepted the measured values, no fix)**: assert `>= 3` only at 900,
  1280, 1440 and 1920 px; at 320, 375 and 640 px measure and attach the value without asserting,
  with a comment naming the accepted owner exception (spec Clarifications 2026-12-04). Measured
  values on 2026-12-03: 320 he 1.91 / en 2.56; 375 he 1.93 / en 3.17; 640 he 3.95 / en 2.65;
  900 3.95 / 3.95; 1280 4.02 / 3.95; 1440 4.05 / 4.00; 1920 4.62 / 4.17. The CSS stays unchanged.

**Checkpoint**: the contrast test passes on `chromium-desktop`; note the worst value per width.

---

## Phase 6: Polish and documents

- [X] T010 [P] Update `docs/design/storefront.md` (research D7). Also these places that still
  describe the old hero: §1 "Selected direction" ("hero photo with the shop name", around line
  101); §7.35 ("The page's only `h1` stays the hero's shop name", around line 1405: now the hero's
  search line); §8.1 item 1 ("the `<h1>` shop name", around line 1426); the §8.1 texts table (add
  rows for `hero.title` and `hero.button`, marked 013); §10 ("the thin hero", around line 1895);
  §11 `design-tokens` row (no `--scrim-large`, around line 1917); §13 the deviations row on text
  bands with `--scrim-large` (around line 2348); §14 item 2 ("header wordmark, home h1, `<title>`
  … read it from settings", around line 2397: the home h1 no longer does) and item 4 ("Thin shop
  name … weight 300", around line 2402: mark it superseded by 013, do not rewrite it). Then §3.2 (the hero `h1` row: 20 px /
  1.2 phone, 34 px / 1.2 from 640 px, weight 600; the "300 weight" list no longer names the hero;
  the note that the hero line is 24 px regular is outdated); §3.3 scrims (no bottom band; the hero
  copy's soft `::before` shadow, 0.5 / 0.3 black, blur 18 px; contrast measured on the real photo
  at seven widths, with the values from T009: at least 3:1 from 900 px; under 3:1 at 320, 375 px
  and at 640 px in English, recorded as an **accepted owner exception** (2026-12-04, the owner
  looked at it and asked for no fix); the phone heading (20 px, weight 600,
  4.13:1 measured) recorded as an **accepted owner exception** (Q1, 2026-12-03), like the banners,
  the strict reading of "bold" being 700; re-measure if the photo changes;
  `--scrim-large` removed; the E2E description of the scrim test); §3.1 `on-photo` row (no
  `--scrim-large`; hero copy: 3:1 or better measured, phone heading an accepted owner exception); §4 (the hero copy is the one deliberate direction exception: top left in both
  languages, written with logical properties and `:dir(rtl)`); §7.28 rewritten from
  contracts/home-hero.md; §8 home screen accept line ("hero with readable name" → the line and
  the button; "text over photos is inside scrim bands" → the new rule); §11 the `home.spec.ts` row;
  §14 a dated entry (2026-12-03, mockup option כ, owner answers Q1 and Q2; the hero `h1` is no
  longer the shop name, which corrects 012's note; the shop name stays in the title,
  `og:site_name`, structured data, header and footer).
- [X] T011 [P] In `docs/owner-guide-he.md` §17 ("להופיע בגוגל"), add a short plain-Hebrew item
  (feminine singular, to the owner): the line on the big photo at the top of the home page,
  "בובות ויצירות סרוגות בעבודת יד", has words people search for in Google; it is fixed text, not
  a setting, so changing it is a small change in the code (ask whoever maintains the site).
- [X] T012 Run `pnpm verify`; `pnpm build`; then, one at a time, `tests/e2e/home.spec.ts` on
  `chromium-desktop`, `chromium-mobile` and `webkit-mobile`, and `tests/e2e/seo.spec.ts` on
  `chromium-desktop` (quickstart.md). Fix only what this feature broke; report anything else.
  **Result (2026-12-04)**: verify passes except `pnpm run audit` (upstream `cross-spawn` advisory,
  lockfile unchanged; `test:pg` run separately: pass); `home.spec.ts` passes on `chromium-desktop`
  and `chromium-mobile`, `seo.spec.ts` on `chromium-desktop`; on `webkit-mobile` everything passes
  except the three tests that move focus with Tab (the older logo-ring test and the two T008
  tests), because WebKit on macOS does not Tab to links; CI runs WebKit on Linux and covers them.
- [X] T014 Owner change (2026-12-03): the keyboard focus ring is white for the buttons of every
  photo section, the hero included. (a) In `src/app/globals.css` remove the
  `[data-hero] .hero-copy :focus-visible { outline-color: var(--color-ink); }` rule added in T002
  (the hero button then takes the existing `[data-on-photo] :focus-visible` white ring; leave that
  rule and the header rules unchanged). (b) In the T008 test in `tests/e2e/home.spec.ts`, assert
  `outline-color` is `on-photo` white (`rgb(255, 255, 255)`) instead of `ink`, and rename the test
  if its name says ink. (c) In T010's §3.1 focus-ring bullet of `docs/design/storefront.md`,
  record the white ring in photo sections (hero and banners) as an **accepted owner exception**
  (2026-12-03): it is not guaranteed 3:1 against every photo pixel around it.
- [X] T013 Set item 013's status in `docs/roadmap.md` to "Done (awaiting owner test)" once T012
  passes.

---

## Dependencies and execution order

- T001 first (T003, T004 and the tests read the new keys).
- US1: T002 → T003 → T004; T005 and T006 in parallel with them; T007 after T004.
- US2 (T008) and US3 (T009) after US1 (they use the copy box and button from T003); both edit
  `tests/e2e/home.spec.ts`, so run them one after the other, after T007.
- T010 after T009 (it records the measured values); T011 any time; T014 before T010 (T010 writes
  its storefront note) and before T012; T012 last but one; T013 last.

### Parallel opportunities

- T005, T006 alongside T002–T004 (different files).
- T010, T011 alongside each other.

## Implementation strategy

Two batches for the implementer, one at a time:

1. **Batch 1 (code and unit tests)**: T001–T006. Checkpoint: `pnpm verify` passes.
2. **Batch 2 (E2E tests and documents)**: T007–T013.

MVP is Batch 1 plus T007: the new hero in place and its tests updated. The button test, the
contrast measurement and the documents complete the feature.

---

## Phase 7: CI fixes after the first push (2026-12-04)

- [X] T015 `pnpm run audit` fails in CI: `cross-spawn` 7.0.6 (through eslint, dev only) has a
  critical and a high advisory (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh), patched from 7.1.0.
  Update the lockfile so every `cross-spawn` resolves to 7.1.2 (within eslint's `^7.0.6` range;
  e.g. `pnpm update cross-spawn`), with no other dependency change. `pnpm run audit` must pass
  and `pnpm install --frozen-lockfile` must succeed.
- [X] T016 CI `chromium-desktop` fails `tests/e2e/storefront-layout.spec.ts` "12-character category
  names …": at 1024 px with two header category links, the ordinary Hebrew name "סלסלות קטנות" no
  longer fits (cut with "…"). Likely cause: feature 012's switch to Rubik, which is wider than
  Assistant, against the `max-w-[95px]` cap on the label in `src/components/shop/HeaderCategories.tsx`
  (storefront.md header budget, 007 D20 / 011 FR-018). Measure the label widths with Rubik first.
  If the 95 px cap is what cuts the name, raise it to the smallest whole value that shows both
  ordinary samples ("סלסלות קטנות", "Small hearts") in full where the test expects, and update the
  numbers in storefront.md (header budget, "about 80–88 px"). If the available half of the header
  is what cuts it, stop and report (owner decision). The test stays as it is.
  **Measured (2026-12-04)**: the cap is not the cause; the header half is. Rubik needs 91 px (he) /
  87 px (en); the label gets 77 / 65 px at 1024 px with two links and 83 / 75 px at 1280 px with
  three. **Owner decision (2026-12-04): accept the "…"** — at these widths an ordinary 12-character
  name may be cut with an ellipsis; no change to the header. So, with no CSS or markup change:
  (a) in `tests/e2e/storefront-layout.spec.ts` "12-character category names …" stop expecting the
  ordinary names in full at 1024 px (two links) and 1280 px (three links); keep every other check
  (44 px link target, `overflow: hidden`, `text-overflow: ellipsis`, the ring on the `<a>`, no
  overlap, the logo centred); if a layout the header supports today shows both ordinary names in
  full (measure, e.g. 1440 px with three links), keep one "shown in full" check there, otherwise
  drop it; rename the test to match; (b) update `docs/design/storefront.md` (header budget text
  around "about 80–88 px … tested: two category links at 1024 px, three at 1280 px", and the §11
  test-matrix header row) with the Rubik widths and the owner decision, dated 2026-12-04.
- [X] T017 CI `webkit-mobile` fails `tests/e2e/home.spec.ts` "header states: see-through only at
  scroll 0 …": `settledHeader` waits only until the header background is more than 0.8 opaque,
  which happens mid-way through the 250 ms CSS fade, then reads the text colour, still fading
  (`rgb(16, 29, 16)` instead of ink `rgb(6, 20, 6)`). Test-only fix: in `settledHeader`, also wait
  until the header's transitions have finished (e.g. poll until
  `document.getElementById('site-header').getAnimations().length === 0`, or until the colour
  equals the expected end colour), so every state is read after the fade. Do not change the
  header CSS, the 250 ms duration or any assertion.
