# Tasks: Search visibility (being found on Google)

**Input**: Design documents from `specs/012-search-visibility/`

**Prerequisites**:
- plan.md (includes the approved wording and the decisions taken at the plan gate)
- spec.md
- research.md (R1–R13)
- data-model.md
- contracts/metadata.md, contracts/structured-data.md, contracts/home-about.md,
  contracts/owner-docs.md
- quickstart.md

**Wording**: the texts are those of plan.md "Proposed wording", **approved by the owner at the
plan gate on 2026-11-29 without changes**. Copy the texts from it exactly (no rewording, no added
punctuation).

**Decided at the plan gate (2026-11-29)** (plan.md "Decisions taken at the plan gate"): the "All
pieces" page gets the visible trail (T017 is built); the link under the home block is kept; the
English wording says "yarn dolls"; SC-003 was amended in spec.md. No task is conditional.

**Rules for every task** (constitution, project `CLAUDE.md`):
- No database change, no new dependency, no client component, no new request from the browser.
- Do not touch `src/app/sitemap.ts`, `src/app/robots.ts`, `alternates()` in `src/server/seo.ts`,
  `src/proxy.ts`, `public/` or `scripts/build-brand-assets.ts` (FR-022; research R1, R2).
- Never read `businessRegNumber` in the new code (FR-010).
- Every visible or search-engine-read string comes from both `src/i18n/messages/he.json` and
  `en.json`; no hard-coded display text.
- No `style` attributes (CSP). Logical CSS only (`pnpm check:css`).
- Exact shapes and values are in the contracts; do not add properties to the JSON-LD.
- Run commands with timeouts; no watch mode or dev servers that do not exit.
- E2E: run `pnpm build` after code changes and before Playwright (the test server runs the last
  build); then one spec file and one project at a time; the full run is left to CI.
  `tests/e2e/seo.spec.ts` runs only on `chromium-desktop` (its `beforeEach`); do not change that
  or `playwright.config.ts`. Test data changed by SQL is restored in `finally` (or by `resetDb()`).
- Tests first inside each batch: write the batch's test tasks before its code tasks, run them
  once to see the new cases fail for the expected reason, then write the code until they pass.
  The task numbers keep their order; only the order of work inside a batch changes. (Batch A:
  T002, the `seo.test.ts` cases of T003, the `brand-assets.test.ts` cases of T004, T006, T013,
  T014. Batch B: T022.)
- No git commits.

**Suggested batches for the implementer** (one at a time): A = Phase 1 + Phase 2; B = Phase 3;
C = Phase 4 + Phase 5.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US3 from spec.md

---

## Phase 1: Foundation (shared by US1 and US2)

**Goal**: the wording, the helpers and the data builders exist and are unit-tested; no page uses
them yet.

- [X] T001 Add the new messages to `src/i18n/messages/he.json` and `src/i18n/messages/en.json`
  (keys in data-model.md "Message keys"; texts from plan.md "Proposed wording"): under `shop` a new
  object `meta` with `homeTitle` and `description.{home, allPieces, category, about, contact,
  privacy, terms, cookies, shippingReturns, accessibility}` (`category` contains the placeholder
  `{category}` exactly once), and under `shop.home` a new object `about` with `heading`, `p1`, `p2`
  and `link`. Leave `common.meta.description` unchanged. `tests/unit/i18n-parity.test.ts` must
  pass as is.
- [X] T002 [P] Create `tests/unit/seo-wording.test.ts` checking, over both message files, the
  wording rules 1–5 of contracts/metadata.md ("Wording rules": home title 30–60 characters with
  `SEED_DEFAULTS.shopNameHe` / `.shopNameEn` from `src/server/db/seed.ts`, starting with the phrase
  and ending with the shop name; descriptions `home`, `allPieces`, `about`, `contact` 120–160
  characters and `privacy`, `terms`, `cookies`, `shippingReturns`, `accessibility` 50–160;
  `category` 50–160 with a 1-character and a 12-character name (`CATEGORY_NAME_MAX` from
  `src/lib/validation/category.ts`); no two descriptions equal within a language and none equal
  to `common.meta.description`; the Hebrew words "בובות", "סרוגות", "עבודת יד", "צמר", "אביבה
  שמואל" and the English "Aviva Shmuel") and rules 1–3 of contracts/home-about.md ("Wording
  rules": `p1` + `p2` 80–120 words per language; the five Hebrew and five English phrases).
- [X] T003 [P] In `src/server/seo.ts` add the pure helpers `fullTitle(title, siteName)` →
  `` `${title} · ${siteName}` `` and `clampDescription(text, max = 160)` exactly as specified in
  contracts/metadata.md ("clampDescription": unchanged when `text.length <= max`; otherwise cut at
  the last space at or before index `max − 1`, trim trailing spaces and `, : ; ·`, append `…`;
  a single over-long word is cut hard at `max − 1` plus `…`; result never longer than `max`). Do
  not change `alternates`, `defaultSocial` or `pageMetadata`. Extend `tests/unit/seo.test.ts` with
  the cases listed in contracts/metadata.md "Tests".
- [X] T004 [P] In `src/lib/brand/index.ts` add `icon192()` and `icon512()`: each finds the entry of
  that width in `manifest.icons`, throws `no icon of width N in the brand manifest` when missing,
  and returns `/brand/<file>` (data-model.md "Brand files"). Extend
  `tests/unit/brand-assets.test.ts`: both return paths of existing files under `public/` whose
  manifest entries are 192×192 and 512×512.
- [X] T005 Create `src/server/structured-data.ts` (`import 'server-only'`; pure functions, no
  database call) with `sellerName(settings, locale)`, `siteGraph({ origin, locale, settings })`
  and `breadcrumbList({ origin, crumbs, pageUrl })` exactly as in data-model.md "Derived values"
  and contracts/structured-data.md (home rules 1–8, trail rules 1–2). Use `shopNameFor` from
  `@/server/settings/shop-name`, `pick` from `@/lib/i18n-fallback`, `SEED_PLACEHOLDERS` from
  `@/lib/seed-placeholders`, `icon512()` and
  the `Crumb` type from `@/components/ui/Breadcrumbs`. Properties without a value are absent
  (never `null` or `""`); `addressCountry` is the constant `'IL'`; `sameAs` order Instagram,
  Facebook, TikTok. The module must not mention `businessRegNumber`, `taxID`, `vatID` or
  `legalName`. Depends on T004.
- [X] T006 Create `tests/unit/structured-data.test.ts` with the unit cases of
  contracts/structured-data.md "Tests" (mock `@/server/env` as `tests/unit/seo.test.ts` does):
  `sellerName` (five cases), `siteGraph` (full Hebrew example, English swap, no English shop
  name, each placeholder omitted, no social link, two links in order, a row with
  `businessRegNumber: '123456782'` whose serialised output contains neither that number nor
  `taxID`/`vatID`, no `null`/`""` values), `breadcrumbList` (two and three crumbs, absolute
  `item`s, last item = `pageUrl`, names verbatim). Depends on T005.

**Checkpoint**: `pnpm typecheck`, `pnpm lint` and `pnpm test:unit` pass.

---

## Phase 2: User Story 1 — pages say what they are about (P1) 🎯 MVP

**Goal**: new home title, the owner's name in the About title, one description per page kind,
previews that follow, and the home "about the shop" block (FR-001–FR-007, FR-016, FR-017, FR-021).

**Independent test**: in both languages, read each page's tab title and description and scroll to
the end of the home page (spec US1; quickstart "By hand" 4–6).

- [X] T007 [US1] In `src/app/[locale]/(shop)/page.tsx` change `generateMetadata` (contracts/
  metadata.md, row "Home"): read `shop.meta`; return `title: t('homeTitle')` (the layout's
  template adds the shop name) together with `pageMetadata({ locale, path: '', title:
  fullTitle(t('homeTitle'), siteName), description: t('description.home'), siteName })`. Update
  the comment above the function. Depends on T001, T003.
- [X] T008 [US1] Create `src/components/shop/HomeAbout.tsx` (server component) with the markup,
  classes, props and `data-testid`s of contracts/home-about.md ("shop/HomeAbout"), and render it
  in `src/app/[locale]/(shop)/page.tsx` as the last section inside the `data-full-bleed` root,
  after the `LOWER_SECTIONS` map, with `heading={home('about.heading')}`,
  `paragraphs={[home('about.p1'), home('about.p2')]}`, `linkText={home('about.link')}` and
  `href={`/${locale}/pages/about`}`. It is rendered whether or not the home row exists. Depends on
  T007 (same file).
- [X] T009 [P] [US1] In `src/app/[locale]/(shop)/shop/page.tsx` `generateMetadata`: replace
  `common('meta.description')` with `shop.meta` `description.allPieces`; title unchanged
  (contracts/metadata.md, row "All pieces"). Depends on T001.
- [X] T010 [P] [US1] In `src/app/[locale]/(shop)/category/[slug]/page.tsx` `generateMetadata`:
  description = `clampDescription(t('description.category', { category: <the category name in the
  page's language, as already picked for the title> }))`; title unchanged (contracts/metadata.md,
  row "Category"). Depends on T001, T003.
- [X] T011 [P] [US1] In `src/app/[locale]/(shop)/pages/[slug]/page.tsx` `generateMetadata`
  (contracts/metadata.md, rows "About" and "Privacy, Terms, …"): add a typed map slug → message key
  (`about`, `privacy`, `terms`, `cookies`, `accessibility` as themselves, `'shipping-returns'` →
  `shippingReturns`) and use `shop.meta` `description.<key>`; for the slug `about` only, when
  `sellerName(settings, locale)` is not `null`, the metadata title (and the title given to
  `pageMetadata`) is `` `${page.title.text} · ${seller}` ``; otherwise the page title alone, as
  today. Do not change the `h1`, the breadcrumb or the page body. Depends on T001, T005.
- [X] T012 [P] [US1] In `src/app/[locale]/(shop)/contact/page.tsx` `generateMetadata`: replace
  `common('meta.description')` with `shop.meta` `description.contact`; title unchanged. Depends on
  T001.
- [X] T013 [US1] Update `tests/e2e/seo.spec.ts` for US1 (contracts/metadata.md "Tests", the
  `seo.spec.ts` items except the icon one): replace the tests "the title and og:title are the shop
  name alone" and "the home page description is the new default message" with the new home title
  and home description checks (read the expected texts from the message files and the shop name
  from the page's `og:site_name` or the database, not hard-coded copies); add the description
  checks for `/shop`, a category page, `/pages/about`, `/pages/privacy` and `/contact` in both
  languages, including "all different" and `og:description` equal to the description; add the
  About title test with a seller name written to `shop_settings` by SQL and with the seed
  placeholder (restore in `finally`); extend the product test with one assertion that its
  description still starts with the price. Keep every other existing test. Depends on T007–T012.
- [X] T014 [US1] Update `tests/e2e/home.spec.ts` (contracts/home-about.md "Tests"): add
  `'home-about'` as the last entry of `SECTION_ORDER`; add the block tests for both languages
  (one `h2` with the heading text, the two paragraphs equal to `p1` and `p2`, `home-about-link`
  leads to `/{locale}/pages/about`, is at least 44 px tall and has the arrow icon, still exactly
  one `h1`; no sideways scroll at 320 px and 1280 px; computed `direction` `rtl`/`ltr` with `text-align:
  start`, never asserting `left` or `right`). If a
  test of the empty home row lists the sections, it ends with `home-about` too. Depends on T008.

**Checkpoint**: `pnpm verify` passes; after `pnpm build`, `seo.spec.ts` (chromium-desktop) and
`home.spec.ts` (chromium-desktop, then chromium-mobile) pass. US1 can be shown on its own.

---

## Phase 3: User Story 2 — the Google result looks like the shop's own (P2)

**Goal**: site name and business data on the home page, trails on inner pages, the 192 px icon
(FR-008–FR-015).

**Independent test**: view source of the home page, a category page, a product page and a content
page and read the JSON-LD; list the icon links (spec US2; quickstart "By hand" 1–3, 7).

- [X] T015 [P] [US2] In `src/app/[locale]/layout.tsx` and `src/app/admin/layout.tsx` add, as the
  third entry of `icons.icon` (after the 32 px PNG), `{ url: icon192(), type: 'image/png', sizes:
  '192x192' }` (contracts/metadata.md "Icons"). Nothing else in the two files changes. Depends on
  T004.
- [X] T016 [US2] In `src/app/[locale]/(shop)/page.tsx` render `<JsonLd data={siteGraph({ origin:
  getEnv().APP_ORIGIN, locale, settings })} />` as the first child of the `data-full-bleed` root
  (the page already loads `settings`; no new query) (contracts/structured-data.md "Home").
  Depends on T005, T008 (same file).
- [X] T017 [US2] In `src/app/[locale]/(shop)/shop/page.tsx` (the visible trail, approved at
  the plan gate): build `crumbs` = `[{ label: common('home'), href:
  `/${locale}` }, { label: all('title') }]`, render `<Breadcrumbs label={common('breadcrumbs')}
  items={crumbs} />` above the heading block, change the root's top padding from `pt-4 lg:pt-6`
  to `pt-2` (as on the category page), and render `<JsonLd data={breadcrumbList({ origin, crumbs,
  pageUrl: `${origin}/${locale}/shop` })} />` (contracts/home-about.md "All pieces visible trail").
  Depends on T005, T009 (same file).
- [X] T018 [P] [US2] In `src/app/[locale]/(shop)/category/[slug]/page.tsx` move the breadcrumb
  items into one `crumbs` constant, pass it to `<Breadcrumbs>` and render `<JsonLd
  data={breadcrumbList({ origin, crumbs, pageUrl: `${origin}/${locale}/category/${category.slug}`
  })} />` (contracts/structured-data.md "Trail", rules 1–4). Depends on T005, T010 (same file).
- [X] T019 [P] [US2] In `src/app/[locale]/(shop)/product/[slug]/page.tsx` render a second
  `<JsonLd>` with `breadcrumbList({ origin, crumbs, pageUrl:
  `${origin}/${locale}/product/${product.slug}` })` from the existing `crumbs` array, next to the
  existing `Product` script. Do not change the `jsonLd` object, the metadata or anything else in
  the file (FR-012). Depends on T005.
- [X] T020 [P] [US2] In `src/app/[locale]/(shop)/pages/[slug]/page.tsx` move the breadcrumb items
  into one `crumbs` constant, pass it to `<Breadcrumbs>` and render `<JsonLd
  data={breadcrumbList({ origin, crumbs, pageUrl: `${origin}/${locale}/pages/${slug}` })} />`
  inside the `<article>`. Depends on T005, T011 (same file).
- [X] T021 [P] [US2] In `src/app/[locale]/(shop)/contact/page.tsx` do the same with `pageUrl`
  `${origin}/${locale}/contact`. Depends on T005, T012 (same file).
- [X] T022 [US2] Extend `tests/e2e/seo.spec.ts` with the structured-data and icon tests of
  contracts/structured-data.md "Tests" (the `seo.spec.ts` items) and of contracts/metadata.md
  (the icon item): home data in both languages with seller details and one social link written by
  SQL (restore in `finally`), and with the seed placeholders; the business number of the settings
  row does not appear in the home page HTML; JSON-LD trail equals the visible trail on a category
  page, a content page, `/contact`, a product page and `/shop`; the product
  page still has its `Product` object; no `application/ld+json` script on `/he/search`,
  `/he/checkout`, `/he/no-such-page` and `/admin/sign-in`; the escaping test with a category
  renamed to `x</script>y`; the `link[rel="icon"][sizes="192x192"]` check on `/he` and
  `/admin/sign-in`. Do not add JSON-LD to the search page although it shows a trail (FR-013).
  Depends on T013 (same file), T015–T021.

**Checkpoint**: `pnpm verify` passes; after `pnpm build`, `seo.spec.ts` (chromium-desktop) passes;
`tests/e2e/catalog.spec.ts` and `tests/e2e/contact.spec.ts` (their usual project) still pass after
the page changes.

---

## Phase 4: User Story 3 — the owner's Google-side steps (P3)

**Goal**: the checklist section and the Hebrew guide chapter (FR-018, FR-019).

**Independent test**: read the two documents against contracts/owner-docs.md.

- [X] T023 [P] [US3] In `docs/launch-checklist.md` add the section "20. Being found on Google
  (feature 012)" after "19. Announce" and before "Running cost", with the eight steps of
  contracts/owner-docs.md in that order and in the file's "Where / Do / Check" style, using the
  `<shop domain>` placeholder.
- [X] T024 [P] [US3] In `docs/owner-guide-he.md` add the chapter "17. להופיע בגוגל" after
  "16. הלוגו" and before the `---` line that precedes the stopwatch drills, covering the nine
  topics of contracts/owner-docs.md in plain Hebrew, feminine singular, short numbered steps, with
  the examples given there. State plainly that a position in Google is not promised and that
  general searches take months.

---

## Phase 5: Polish and gate

- [X] T025 Update `docs/design/storefront.md` exactly as the table "Design document" of
  contracts/home-about.md lists (§1, §3.3, §6, §7.7, new §7.35, §8.1, §8.9, §8.10, §8.14, §11,
  §14), and add a line to the change list at the top of the file if it keeps one. §14 records
  the decisions of the plan gate (2026-11-29) listed in plan.md.
- [X] T026 In `docs/roadmap.md` set the 012 row's status to "Done (awaiting owner test)".
- [X] T027 Run `pnpm verify`, then `pnpm build`, then the E2E files of quickstart.md "Automated
  checks" one at a time; fix what fails. Confirm `git status` shows no change under `public/`,
  `src/app/sitemap.ts`, `src/app/robots.ts` or `src/proxy.ts`.
- [X] T028 By hand, by the coordinator or the developer (not the implementer): quickstart.md "By
  hand before the release" steps 1–3 (Rich Results Test and Schema Markup Validator in code mode
  with the local page source of `/he`, `/en`, a category page, a product page and
  `/he/pages/about`; the business number absent). Record the result (errors, warnings) under this
  task for the Phase D gate report (FR-014, SC-003).

  **Result (coordinator, 2026-11-29)**, pages read from the local server (`localhost:3001`, this
  branch): `/he`, `/en`, `/{he,en}/category/featured`, `/{he,en}/product/bear`,
  `/{he,en}/pages/about`.

  - **Step 2, Schema Markup Validator (`validator.schema.org`), the whole page source of all eight
    pages**: 0 errors, 0 warnings on every page. Read: `WebSite` (url, name, alternateName,
    inLanguage, publisher) and `OnlineStore` on the two home pages; `BreadcrumbList` on the
    category, product and About pages; `Product` with its `Offer` on the product pages.
  - **Step 1, Google's Rich Results Test, tab "Code"**:
    - category page: "Breadcrumbs", 1 valid item, 0 errors;
    - `/he/pages/about`: "Breadcrumbs", 1 valid item, 0 errors;
    - `/he` and `/en`: 2 valid items, 0 errors: "Organization" (remark, optional: `Invalid URL in
      field "logo"`, the local address) and "Local businesses" (remarks, optional: missing
      `address`, which the local database leaves out, and missing `image`). No site-name item, as
      expected (SC-003 as amended);
    - product page: "Product snippets" 1 valid item, "Breadcrumbs" 1 valid item, and "Merchant
      listings" 1 **invalid** item: `Invalid URL in field "image"`. The image address starts with
      `http://localhost:3001`; with the same data and a public-style address
      (`https://www.example.com/…`) the test shows 3 valid items and 0 errors. So the error comes
      from the local address only (quickstart: "expected locally"); re-check on the live site
      (launch checklist section 20, step 7). Optional remarks on the unchanged `Product` data:
      no global identifier, `shippingDetails`, `hasMerchantReturnPolicy` (expected, FR-012).
  - **Step 3**: the business number saved in the local settings row appears in neither home page's
    source; no `taxID`, `vatID`, `legalName`; with no social link saved there is no `sameAs`.
  - **How the checks differ from the quickstart's wording**:
    1. The Rich Results Test was driven through browser automation, which cannot paste a 110 KB
       file. It was given a small HTML document that holds each page's JSON-LD blocks exactly as
       the page serves them (taken out by a script), not the whole source. The Schema Markup
       Validator got the whole source.
    2. The local database holds the seed placeholders for the seller name and address, so the
       local home pages carry no `founder` and no `address`. The full shape of
       contracts/structured-data.md (with `founder`, `address`, `sameAs`) was tested as a snippet
       built from the local output: Schema Markup Validator 0 errors, 0 warnings; Rich Results
       Test 2 valid items, 0 errors, with optional remarks only (`postalCode` and
       `addressLocality`: the address is one line in Settings, research R3; `image` for "Local
       businesses").
    3. In the Rich Results Test the inner pages were run in Hebrew only (the quickstart's list);
       the English inner pages were run in the Schema Markup Validator.

---

## Phase 6: Owner feedback at the Phase D gate (2026-11-30)

The owner found that the new texts say Aviva makes only dolls. Dolls are her main thing, and she
makes other pieces too. The corrected wording is in plan.md "Proposed wording" (approved by the
owner on 2026-11-30; spec.md "Owner answers", item 6). Tests first.

- [X] T029 Update the tests to the corrected wording of plan.md "Proposed wording":
  `tests/unit/seo-wording.test.ts`, `tests/e2e/seo.spec.ts`, `tests/e2e/home.spec.ts` (and any
  other test that quotes the old home title, descriptions or home block text). Limits and required
  words are unchanged (FR-001, FR-004, FR-007, FR-016). See the unit test fail before T030.
- [X] T030 In `src/i18n/messages/he.json` and `en.json` replace `shop.meta.homeTitle`,
  `shop.meta.description.{home,allPieces,about,contact}` and `shop.home.about.{heading,p1,p2}`
  with the corrected wording, copied exactly from plan.md. No other key changes.
- [X] T031 Update the documents that quote or describe the old wording: `docs/design/storefront.md`
  (the `about.heading`, `about.p1`, `about.p2` rows and any quoted home title; note the 2026-11-30
  rewording in §14), `docs/launch-checklist.md` section 20 (the quoted home title),
  `docs/owner-guide-he.md` chapter 17 (the two sentences that speak only of dolls: say the dolls
  and her other pieces), `docs/roadmap.md` (the 012 goal line: dolls and other handmade pieces).
- [X] T032 Run `pnpm verify`, `pnpm build`, then `tests/e2e/seo.spec.ts` (chromium-desktop) and
  `tests/e2e/home.spec.ts` (chromium-desktop, then chromium-mobile), one at a time.

## Phase 7: Owner feedback at the Phase D gate (2026-12-02)

The owner asked that the texts say "במיוחד בשבילכם" (especially for you) instead of "אחרי שאתם
מזמינים" (after you order). spec.md "Owner answers", item 7.

- [X] T033 Replace these message values with the exact strings below (he.json / en.json), update
  every test and document that quotes the old values (`tests/unit/seo-wording.test.ts` pinned
  block; `docs/design/storefront.md` rows for `about.p2` and the "All pieces" intro), then run
  `pnpm verify`, `pnpm build`, `seo.spec.ts` (chromium-desktop), `home.spec.ts` (chromium-desktop)
  and `catalog.spec.ts` (chromium-mobile). Keys: `shop.meta.description.allPieces` (he),
  `shop.meta.description.category` (he, en), `shop.meta.description.home` (en),
  `shop.home.about.p2` (he, en) as in plan.md "Proposed wording"; and `shop.catalog.intro`
  (he: "כל יצירה כאן אני סורגת ביד, במיוחד בשבילכם."; en: "I knit or crochet every piece here by
  hand, especially for you."), `shop.product.shippingText` (he: "אני מכינה כל הזמנה במיוחד
  בשבילכם, ואז אפשר לקבל אותה במשלוח או לאסוף."; en: "I make every piece especially for you, then
  ship it to you or hold it for pickup.").

## Phase 8: Site font (owner decision at the Phase D gate, 2026-12-02)

Outside the search scope of 012; the owner asked for it in this branch. spec.md "Owner answers",
item 8. Runs after T033 (both touch `docs/design/storefront.md`).

- [X] T034 Change the site font from Assistant to **Rubik** everywhere:
  - `src/app/fonts.ts`: `Rubik` from `next/font/google` (variable, no `weight` list), subsets
    `hebrew` + `latin`, `display: 'swap'`, CSS variable `--font-rubik`; rename the export and update
    its users (`src/app/[locale]/layout.tsx`, `src/app/admin/layout.tsx`,
    `src/app/global-error.tsx`); `src/app/globals.css` `--font-sans` points to it. Self-hosted as
    today: CSP `font-src 'self'` unchanged; no request to Google from the browser; no new
    dependency.
  - Weights and sizes stay as they are (Rubik covers 300–900). Change nothing else in the look.
  - Update every test that names Assistant or `--font-assistant`.
  - Documents: `docs/design/storefront.md` (§2 Fonts row, §3.2 title and first paragraph, §1 / the
    opening summary lines that say "Assistant", the §11 font-file line, every other "Assistant"
    mention, and a dated line in §14: owner decision 2026-12-02, Rubik chosen after a comparison of
    Assistant, Rubik, Fredoka, Frank Ruhl Libre, Secular One and Varela Round) and `PRODUCT.md`
    (the "Storefront look" line: Rubik instead of Assistant, dated 2026-12-02). Do not edit
    `specs/001-online-crafts-shop/`.
- [X] T035 Run `pnpm verify`, `pnpm build`, then one at a time: `bundle-size.spec.ts`,
  `a11y.spec.ts`, `home.spec.ts` (chromium-desktop each) and `home.spec.ts`, `catalog.spec.ts`,
  `checkout.spec.ts` (chromium-mobile each, if the file exists); fix what fails.

---

## Dependencies

- Phase 1 blocks everything. T005 needs T004; T006 needs T005.
- Phase 2 (US1) needs T001, T003, T005. T007 → T008 (same file). T013 after T007–T012; T014 after
  T008.
- Phase 3 (US2) needs T004, T005. Same-file order: T008 → T016; T009 → T017; T010 → T018;
  T011 → T020; T012 → T021; T013 → T022. US2 can be built without US1's wording only for T015 and
  T019; the other pages are shared, so build US1 first.
- Phase 4 (US3) is independent of the code.
- Phase 5 after all.

## Parallel examples

- Phase 1: T002, T003, T004 together (different files); then T005, T006.
- Phase 2: T009, T010, T011, T012 together after T007/T008's inputs exist.
- Phase 3: T015, T018, T019, T020, T021 together; T016 and T017 touch files of Phase 2.
- Phase 4: T023 and T024 together.

(The coordinator still runs implementer batches one at a time; [P] only says the files differ.)

## Implementation strategy

- **MVP = Phase 1 + Phase 2 (US1)**: the words. It is the strongest signal the site controls and
  is complete on its own.
- Then Phase 3 (US2), which depends on Google's processing, then the documents (US3), then the
  design document, roadmap, full verification and the by-hand validator checks.

## Requirement coverage

| Requirement | Tasks |
|---|---|
| FR-001 home title | T001, T002, T007, T013 |
| FR-002 About title | T005, T006, T011, T013 |
| FR-003 other titles unchanged | T009–T012 (titles untouched), T013 |
| FR-004 descriptions | T001, T002, T003, T007, T009–T012, T013 |
| FR-005 product description unchanged | T013, T019 (file otherwise untouched) |
| FR-006 previews | T007, T009–T012 (through `pageMetadata`), T013 |
| FR-007 words | T001, T002 |
| FR-008 site name | T005, T006, T016, T022 |
| FR-009, FR-010 business and owner, nothing new, no business number | T005, T006, T016, T022 |
| FR-011 trails | T005, T006, T017–T021, T022 |
| FR-012 product data kept | T019, T022 |
| FR-013 no data on unlisted pages | T022 |
| FR-014 validators | T028 (by hand), T006/T022 (shape) |
| FR-015 192 px icon | T004, T015, T022 |
| FR-016 home block | T001, T002, T008, T014, T025 |
| FR-017 fixed wording, no admin fields | T001 (no admin task exists) |
| FR-018, FR-019 owner documents | T023, T024 |
| FR-020 no tracking or third party | rules above; T027 (`bundle-size.spec.ts`, `headers` tests in `pnpm verify`) |
| FR-021 both languages | T001 (`i18n-parity.test.ts`), T002 |
| FR-022 sitemap, robots, canonical untouched | rules above; T027 |
| FR-023 roadmap | T026 |
| SC-001, SC-002 | T002, T013, T014 |
| SC-003 | T028 |
| SC-004 | T015, T022 |
| SC-005 | T027 |
| SC-006 | T024 (owner test at the gate) |
| SC-007 | T023 (step 8; watched after the release) |
