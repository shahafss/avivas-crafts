# Contract: `shop/HomeHero` (013)

The UI contract for the home page's first section after this feature. Binding values come from the
spec ("Owner decisions", Clarifications) and research D1–D5; storefront.md §7.28 is rewritten to
match.

## Props

| Prop | Type | Source on the home page |
|------|------|-------------------------|
| `title` | `string` | `home('hero.title')` |
| `button` | `string` | `home('hero.button')` |
| `href` | `string` | `/${locale}/shop` (the existing `shop` constant) |
| `alt` | `string` | `home('hero.alt')` (unchanged) |

The `name` prop (shop name from Settings) is removed.

## Markup

```text
<section data-hero data-on-photo data-testid="home-hero" aria-labelledby="home-hero-title" …>
  <HomePhoto id="hero" alt priority />                      (unchanged)
  <div aria-hidden="true" class="scrim-band scrim-band-top row-start-1" />   (unchanged)
  <div class="hero-copy …" data-testid="home-hero-copy">
    <h1 id="home-hero-title">{title}</h1>
    <LinkButton href variant="soft" data-testid="home-hero-button">{button}</LinkButton>
  </div>
</section>
```

- Exactly one `h1` on the page, inside the hero. No `lang` attribute on it (both texts exist in
  both message files).
- No other element in the hero carries a `scrim-band` class.

## Messages (`shop.home.hero.*`)

| Key | he | en |
|-----|----|----|
| `title` (new) | בובות ויצירות סרוגות בעבודת יד | Handmade crocheted dolls and more |
| `button` (new) | לכל היצירות | See all pieces |
| `alt` | unchanged | unchanged |

## Look

| | Phone (< 640 px) | From 640 px |
|-|------------------|-------------|
| Place | grid row 3, bottom of the photo, centred, `padding-bottom: 24px`, 16 px side padding | absolute with `grid-row: auto; align-self: auto` (mandatory, research D1), top `var(--header-h) + 18px`, 40 px from the **left** edge in both languages, `max-inline-size: calc(100% - 80px)` |
| `h1` | 20 px / 1.2, weight 600, white, centred, `text-wrap: balance` | 34 px / 1.2, weight 600, white, aligned left (one line where it fits) |
| Gap h1 → button | 12 px | 14 px |
| Button | `soft` (sage, `ink` text, 48 px tall pill), centred | `soft`, aligned left with the `h1` |
| Soft shadow (`::before`) | black 0.5, blur 18 px, `inset-block: -16px`, `inset-inline: 4px`, radius 40 px | black 0.3, blur 18 px, `inset-block: -14px`, `inset-inline: -26px`, radius 40 px |

- The `h1` keeps the existing `[data-on-photo]` text shadow (comfort only).
- Focus: the button keeps the white `[data-on-photo]` focus ring, like the banner buttons (owner
  decision 2026-12-03, replacing the earlier `ink` answer); no hero-specific focus rule. A white
  ring that is not 3:1 against the photo around it is an accepted owner exception (all photo
  sections).
- Phone: the copy box has `justify-self: center`, so it and its shadow hug the text on every phone
  width (owner decision); reset to `auto` from 640 px.
- The section gets `overflow: clip` (the shadow never spills onto the next section).
- `.scrim-band { position: relative }` stays (the top strip must paint above the photo).
- Hero height, photo crops, `object-position`, the top strip and the header over the hero: as
  today.

## Readability

- White `h1` text against the brightest photo pixel inside the `h1`'s box (with the copy's shadow,
  without the text): at least 3:1 at 320, 375, 640, 900, 1280, 1440 and 1920 px, both languages
  (research D5). The phone heading (20 px / 600, 4.13:1 measured) is an accepted owner exception
  (Q1): it counts as large text only if weight 600 is taken as bold.
- **Amended 2026-12-04 (owner)**: the E2E measurement found under 3:1 at 320 px (he 1.91, en
  2.56), 375 px (he 1.93) and 640 px (en 2.65). The owner accepted the look as it is: the 3:1
  assertion applies at 900, 1280, 1440 and 1920 px; at 320, 375 and 640 px the values are measured,
  attached to the report and recorded in storefront.md §3.3 as an accepted owner exception.

## Tests

See research D6: `tests/e2e/home.spec.ts` (text, weight, place, button, no bottom band, shadow,
no sideways scroll, contrast), `tests/unit/design-tokens.test.ts` (`--scrim-large` removed),
`tests/unit/seo-wording.test.ts` (search words in the hero line), `tests/e2e/seo.spec.ts` re-run.
