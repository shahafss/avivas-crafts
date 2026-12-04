# Contract: the home "about the shop" block and the "All pieces" trail (UI) (012)

Research R8, R9. Section numbers (§) are `docs/design/storefront.md`; the design document is
updated in the same branch (see "Design document" below).

## `shop/HomeAbout` (server) — `src/components/shop/HomeAbout.tsx`

Placed by `src/app/[locale]/(shop)/page.tsx` as the last section inside the `data-full-bleed`
root, after `home-banner-shelf`, so the footer follows it directly. It is always shown (also when
the home row is omitted or the shop is empty). The sections above keep their order and look
(FR-016).

Props: `heading`, `paragraphs: string[]`, `linkText`, `href` (full path including the locale). The
component holds no text; the page passes `shop.home.about.*`.

```text
<section data-testid="home-about" aria-labelledby="home-about-title" class="bg-paper">
  <div class="mx-auto w-full max-w-[1240px] px-4 py-14 lg:px-6 lg:py-20">
    <div class="mx-auto grid max-w-[65ch] gap-4">
      <h2 id="home-about-title"
          class="text-[28px] leading-[1.15] font-bold tracking-[-0.01em] text-balance lg:text-[40px]">
        {heading}
      </h2>
      <p class="text-[17px] leading-[1.75]">{paragraphs[0]}</p>
      <p class="text-[17px] leading-[1.75]">{paragraphs[1]}</p>
      <div>
        <Link href="/{locale}/pages/about" data-testid="home-about-link"
              class="inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-ink underline underline-offset-4">
          {linkText}<Icon name="arrow" size={20} />
        </Link>
      </div>
    </div>
  </div>
</section>
```

- Tokens only: `paper` background, `ink` text (18.9:1, §3.1); Section title role for the h2 and
  Prose body size for the paragraphs (§3.2); measure 65ch (§3.2); container 1240 px and gutters
  16/24 px (§3.3); padding-block 56 px, 80 px from 900 px (new line in §3.3); the link copies the
  band link (§7.30) including the directional `arrow` icon, which flips in Hebrew.
- Text is start-aligned (right in Hebrew, left in English); the 65ch column is centred in the
  container.
- No `style` attribute, no physical properties, no client code, no image.
- The page's only `h1` stays the hero's shop name; this heading is an `h2`.
- The link is kept (owner, plan gate 2026-11-29).

### Wording rules (checked by `tests/unit/seo-wording.test.ts`)

1. `p1` + `p2` have 80–120 words in each language (split on whitespace) (FR-016).
2. Hebrew `p1` + `p2` contain "בובות סרוגות", "בובות צמר", "עבודת יד", "אביבה שמואל", "נתניה".
   English: "crocheted dolls", "yarn dolls", "handmade", "Aviva Shmuel", "Netanya".
3. `heading` and `link` are not empty and differ between the languages.

## "All pieces" visible trail — `src/app/[locale]/(shop)/shop/page.tsx` (approved at the plan gate)

The page gains `<Breadcrumbs>` above its heading, built as on the category page:

- `label` = `common.breadcrumbs`; items: `{ label: common.home, href: '/{locale}' }`,
  `{ label: shop.allPieces.title }`.
- The page's top padding becomes the category page's (`pt-2`, replacing `pt-4 lg:pt-6`), so both
  catalog pages start at the same height.
- The same array feeds `breadcrumbList` ([structured-data.md](./structured-data.md)).

## Tests

- `tests/e2e/home.spec.ts`:
  - `SECTION_ORDER` gains `'home-about'` as the last entry (both languages).
  - Both languages: the block has one `h2` with the text of `shop.home.about.heading`; its two
    paragraphs equal `p1` and `p2`; `home-about-link` leads to `/{locale}/pages/about`, is at least
    44 px tall and has the arrow icon; the page still has exactly one `h1`.
  - At 320 px and 1280 px: no sideways scroll on the home page; the block's text column is not
    wider than the viewport minus the gutters; the heading and paragraphs have computed `direction` `rtl` in
    Hebrew and `ltr` in English with `text-align: start` (do not assert `left` or `right`:
    Chromium reports `start`).
  - An empty home row (existing empty-state test, if it lists the sections) still ends with
    `home-about`.
- `tests/e2e/seo.spec.ts`: `/he/shop` and `/en/shop` show the trail "Home › All pieces" with the
  home link, and the JSON-LD trail equals it (listed in [structured-data.md](./structured-data.md)).
- `tests/e2e/a11y.spec.ts` and `tests/e2e/language.spec.ts` (axe on the home page in both
  languages) and `tests/e2e/bundle-size.spec.ts` are re-run unchanged and must pass.

## Design document (`docs/design/storefront.md`), same branch

| Section | Change |
|---|---|
| §1 Selected direction, "Home page" line | the order ends "… → shelf photo banner → about-the-shop text block → footer" |
| §3.3 Space | home page sections: the about block's padding 56 px (80 px from 900 px) |
| §6 Brand assets, last paragraph | the page metadata that uses the files is now `specs/012-search-visibility/contracts/metadata.md` (192 px icon declared; 512 px icon used as the business logo in the data for search engines) |
| §7.7 `ui/Breadcrumbs` | also shown on "All pieces" and Contact; each page that shows it (except search) states the same trail for search engines from the same array |
| new §7.35 `shop/HomeAbout` (server) | the block above: markup, sizes, texts, link, rules |
| §8.1 Home | section list gains `home-about` before the footer; the texts table gains the four `shop.home.about.*` rows; the acceptance line gains the block (last section, readable at 320 px, link to About) |
| §8.9, §8.10, §8.14 | one line each: the page's description and trail data (contracts of 012); §8.14 also the visible trail |
| §11 Verification | one row: "Search visibility (012; `seo.spec.ts`, `home.spec.ts`, `structured-data.test.ts`, `seo-wording.test.ts`)" with what is checked |
| §14 Decisions | the owner's decisions of 2026-11-24/26 (block at the bottom, fixed wording) and those taken at the plan gate on 2026-11-29 (plan.md "Decisions taken at the plan gate") |
