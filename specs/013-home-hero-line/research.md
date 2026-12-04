# Research: New home page hero (one search line and a button)

Decisions for the plan. The owner's design values (spec "Owner decisions", Clarifications) are
fixed; this file decides how to build and check them in the code as it is today (on top of 012).

## D1. Where the copy sits: in the grid on phones, placed absolutely from 640 px

- **Decision**: one copy box (`.hero-copy`, `data-testid="home-hero-copy"`) holds the `h1` and the
  button.
  - **Phone (below 640 px)**: it stays in the hero's grid, in the last row (`row-start-3`, aligned
    to the bottom), centred (`text-center`, items centred), with `padding-bottom: 24px` and 16 px
    side padding. In the flow, so a line that wraps (320 px, 200% text size) makes the section
    taller instead of overflowing it, like today.
  - **From 640 px**: `position: absolute`, `inset-block-start: calc(var(--header-h) + 18px)` (the
    hero is pulled up by `--header-h`, so its top is the header's top; 18 px is the mockup's gap),
    **40 px from the left edge in both languages**, `max-inline-size: calc(100% - 80px)` so a wrap
    stays inside the photo.
  - The left side is written with logical properties only, because physical properties fail
    `pnpm check:css` and physical Tailwind utilities fail lint (storefront.md §2): in `globals.css`,
    `.hero-copy` gets `inset-inline-start: 40px`, `text-align: start`, `align-items: start` (English,
    LTR: start = left), and `.hero-copy:dir(rtl)` swaps to `inset-inline-start: auto;
    inset-inline-end: 40px`, `text-align: end`, `align-items: end` (Hebrew, RTL: end = left). The
    same `:dir(rtl)` pattern the menu drawers already use (`globals.css`, `.drawer-start:dir(rtl)`).
    Phone rules (centred) need no direction rule.
- **Rationale**: the owner wants the top-left place in Hebrew too (the photo's empty side; the
  woman sits on the right), so it is the left side, not the reading-start side. This is a
  deliberate direction exception, recorded in storefront.md §4 and §7.28. 640 px is where the hero
  already switches to its wide photo crop (§6), and the contrast was measured on that crop.
- **Alternatives**: absolute on phones too (rejected: text could overflow the section at 200%
  zoom); plain `inset-inline-start` for both (rejected: would put the Hebrew line on the right,
  over the woman); physical `left` (rejected: fails the project's logical-CSS checks); aligning
  with the header's 1240 px column on wide screens (rejected by the owner, Q2).
- **Grid reset (mandatory)**: the hero `section` is a grid, and an absolutely placed child that
  keeps a grid row takes that row as its containing block (CSS Grid §9.1). So the 640 px rule sets
  `grid-row: auto; align-self: auto` on `.hero-copy` (unlayered CSS, which beats the Tailwind
  `row-start-3 self-end` utilities); then the containing block is the whole section.
- **Known effect**: the copy is out of the flow from 640 px, so the hero's minimum height must
  keep it clear of the bottom; at 640 px the hero is 460 px tall and the copy ends at about
  200–230 px, leaving at least about 230 px below it, more at wider widths. Checked by the
  position test (D6).
- **No spill on phones**: on phones the copy box ends at the hero's bottom and its blurred
  `::before` reaches past it; the section gets `overflow: clip` so the shadow never darkens the
  section below. Nothing in the hero needs to overflow (the header is outside it).

## D2. The soft shadow behind the copy

- **Decision**: a `::before` pseudo-element on `.hero-copy`, `z-index: -1` inside a new stacking
  context (`isolation: isolate` on the box), `background: rgb(0 0 0 / var(--hero-shadow))`,
  `filter: blur(18px)`, `border-radius: 40px`. Phone: `--hero-shadow: 0.5`, `inset-block: -16px`,
  `inset-inline: 4px` (the box already has 16 px side padding). From 640 px: `--hero-shadow: 0.3`,
  `inset-block: -14px`, `inset-inline: -26px` (logical properties only, as `check:css` requires).
  Values from the approved mockup (option כ). `--hero-shadow` is a custom property set in
  `globals.css` for `.hero-copy`, overridden in the 640 px media query.
- **Hugging the text on phones** (owner answer, plan review): below 640 px the copy box is a grid
  item and would stretch to the full width, taking the shadow with it. `.hero-copy` gets
  `justify-self: center` (unlayered CSS), so the box, and its shadow, is only as wide as the
  line and the button; the 640 px rule resets it to `justify-self: auto`.
- **Focus ring** (owner answer, changed 2026-12-03 during implementation): the hero button keeps
  the white `[data-on-photo] :focus-visible` ring, like the banner buttons; there is no
  hero-specific focus rule (the earlier `ink` override is removed). A white ring over a photo is
  not guaranteed 3:1 against every pixel around it; the owner accepts this as an exception for
  all photo sections, recorded in storefront.md §3.1.
- The existing `[data-on-photo] :is(h1, h2, p)` text shadow keeps applying to the `h1` (for
  comfort, not counted). The button is the sage `soft` pill with `ink` text (no shadow needed).
- **Rationale**: a pseudo-element needs no extra markup and no image; it grows with the text.
- **Alternatives**: a radial-gradient background (rejected: an elliptical gradient on a wide,
  short box darkens less behind the ends of the line); keeping a full-width band (rejected by the
  owner).

## D3. What goes from the old hero

- **Decision**: remove the bottom band (`.scrim-band-bottom` and its `::after` feather), the shop
  name and its `fallbackAttrs` from the hero, and the now-unused pieces of CSS: the
  `.scrim-band` base background and `::after` (only the bottom band used them), and the
  `--scrim-large` token (only the bottom band used it). The top strip keeps its classes
  `scrim-band scrim-band-top` and its gradient exactly (tests and §3.3 refer to it); its rule
  already sets the whole `background`, so the base background was never visible there.
- **Rationale**: principle V (no dead code); the token test must not keep checking a token that
  nothing uses.
- **Alternatives**: keep `--scrim-large` "for later" (rejected: unused).

## D4. Texts and props

- **Decision**: new messages `shop.home.hero.title` ("בובות ויצירות סרוגות בעבודת יד" /
  "Handmade crocheted dolls and more") and `shop.home.hero.button` ("לכל היצירות" /
  "See all pieces"), beside the existing `shop.home.hero.alt`. `HomeHero` takes `title`,
  `button`, `href` and `alt` (all strings); the home page passes `home('hero.title')`,
  `home('hero.button')` and the existing `shop` path (`/${locale}/shop`). The button is the
  existing `LinkButton` with `variant="soft"` (as on the banners), `data-testid="home-hero-button"`.
  The `h1` keeps `id="home-hero-title"` (the section's `aria-labelledby`).
- **Rationale**: constitution I (all text from both message files); the banners already use the
  same "See all pieces" wording and button.
- **Voice check** (PRODUCT.md): the line names what the shop offers, does not say "only dolls"
  ("and more" / "ויצירות"), and claims only "handmade" and "crocheted", both true. No first-person
  verb, so no gender form to get right. `getSettings()` is still needed on the home page (the
  structured data), so nothing else changes there.
- **Note**: the English about-block heading (012) is "Handmade crocheted dolls and more by Aviva
  Shmuel", close to the new h1. Accepted: it is an h2 further down, and both are the owner's
  wording.

## D5. Readability check on the real photo

- **Decision**: an automated measurement in the E2E suite (`chromium-desktop` only, both
  languages, widths 320, 375, 640, 900, 1280, 1440, 1920): wait until the hero `img` has
  `complete && naturalWidth > 0`, make the `h1`'s text and text shadow transparent (set through
  `element.style` in `page.evaluate`, which the CSP allows, as the existing header test does; no
  injected `<style>` tag; the copy's own shadow stays), screenshot the `h1`'s box, decode it with `sharp` (already a
  dependency), take the brightest pixel's relative luminance L and assert
  `(1.05) / (L + 0.05) >= 3` (white text). The worst value per width is attached to the test
  report, and the gate report lists them.
- Wait for `document.fonts.ready` first (the Rubik swap changes the box). At 320 and 375 px the
  desktop project loads the `p400` phone file at pixel density 1 where phones load `p565`: the
  same crop, so the measurement holds.
- **Rationale**: SC-004 needs a number per width, and only the real photo, crop and shadow give it.
  The `h1` box is a strict area (it includes the gaps between letters, which are the brightest).
- **Owner answer (2026-12-04)**: 320, 375 (both languages) and 640 px (English) measured under
  3:1; the owner accepted the look with no change. The test asserts 3:1 from 900 px and only
  measures and attaches the values at 320, 375 and 640 px.
- **If a width fails**: stop and ask the owner (the shadow strength is the owner's decision); do
  not darken it silently.
- **Alternatives**: a one-off manual measurement (rejected: would not catch a later change to the
  photo or the layout); computing on the image file alone (rejected: ignores the crop, the
  `object-position` and the blur).

## D6. Tests that change

- `tests/e2e/home.spec.ts`:
  - "sections in order, one h1 (the shop name)" → the h1 text is `shop.home.hero.title`, still the
    only h1 and inside the hero.
  - The weight check: the hero h1 is `600`.
  - "the hero shop name is centred" → **position test**: at 375 px the copy box is centred
    (text midpoint within 2 px of the hero's midpoint; `text-align: center`) and the button's
    bottom edge is 24 ± 2 px above the hero's bottom (the box's own bottom is the hero's bottom:
    the 24 px is its padding); at 375×667 and 1280×720 the button is on the first screen (SC-001); at 640, 1280 and 1920 px, in both languages, the copy's left
    edge is 40 ± 1 px from the hero's left edge, its top is `--header-h + 18` ± 2 px below the
    hero's top, and the button sits under the h1, left-aligned with it.
  - "text over the hero sits inside scrim bands" → **no bottom band**: the hero holds exactly one
    `[class*="scrim-band"]` element, the top strip; the copy's `::before` has the 0.5 / 0.3 black
    and a blur; the two banner checks stay as they are. The 60-character shop name loop leaves
    the hero tests (the name is no longer in the hero); it stays in the header tests.
  - "at scroll 0 the hero has no paragraph, the h1 is the shop name, …" (`chromium-mobile`):
    the h1 is the new line; the other checks stay.
  - "no sideways scroll at 320 px" keeps its scroll check and checks the copy (not the name) lies
    inside the hero.
  - New: the hero button reads `shop.home.hero.button`, leads to `/{locale}/shop`, is at least
    44 px tall, and shows the white focus ring on keyboard focus (owner change, 2026-12-03).
  - New: the contrast measurement (D5).
- `tests/unit/design-tokens.test.ts`: drop the `--scrim-large` check; the `--scrim-text` and top
  strip checks stay.
- `tests/unit/seo-wording.test.ts`: add a check that the hero line holds the search words
  (SC-002) in both languages and does not contain the shop name.
- `tests/e2e/seo.spec.ts`: it does not assert the home `h1` (its h1 checks are on the About page);
  no change expected. The plan re-runs it to confirm.

## D7. Documents

- `docs/design/storefront.md`: §7.28 rewritten (copy box, places, sizes, shadow, button); §3.3
  scrims (no bottom band, the hero copy's soft shadow, the measured contrast, the owner's Q1
  decision that 20 px / 600 counts as large text, "re-measure when the photo changes",
  `--scrim-large` removed); §3.2 if it lists the hero's 300 weight; §4 (the physical-left
  exception); §8 home screen accept line ("hero with readable name" → line and button); §11
  verification row for `home.spec.ts`; §14 a dated decision entry.
- 012's statement "the h1 is the shop name" (012 research D on site names) is corrected in
  storefront.md and in this feature's records; 012's folder is not edited (spec FR-012). The
  shop name still reaches search engines through the page title (ends with it), `og:site_name`,
  the `WebSite`/`Organization` data, the header logo's name and the footer.
- `docs/owner-guide-he.md`: a short note in §17 ("להופיע בגוגל") or a new short item: the line on
  the home photo is fixed text that contains words people search for; changing it is a small code
  change, not a setting.
- `docs/roadmap.md`: status at the end of the feature.
