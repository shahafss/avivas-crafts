# Quickstart: checking search visibility (012)

What each check proves is in the contracts:
[metadata](./contracts/metadata.md), [structured data](./contracts/structured-data.md),
[home block](./contracts/home-about.md), [owner documents](./contracts/owner-docs.md).

## Prerequisites

- Local database migrated and seeded (`pnpm db:migrate`, `pnpm db:seed`). No new migration.
- For a realistic look, fill Settings → business details in the local admin area (a name, an
  address, an email, a phone) and one social link. With the seed's placeholders the business data
  correctly leaves those details out.
- Dev server: `pnpm dev` (port 3001).

## Automated checks

```bash
pnpm verify
```

Then build once and run the E2E specs this feature touches, one file at a time (the full E2E run
is left to CI):

```bash
pnpm build
```

```bash
pnpm exec playwright test tests/e2e/seo.spec.ts --project=chromium-desktop
```

```bash
pnpm exec playwright test tests/e2e/home.spec.ts --project=chromium-desktop
```

```bash
pnpm exec playwright test tests/e2e/home.spec.ts --project=chromium-mobile
```

```bash
pnpm exec playwright test tests/e2e/language.spec.ts --project=chromium-desktop
```

```bash
pnpm exec playwright test tests/e2e/a11y.spec.ts --project=chromium-desktop
```

```bash
pnpm exec playwright test tests/e2e/bundle-size.spec.ts --project=chromium-desktop
```

Expected: all pass. `seo.spec.ts` covers titles, descriptions, previews, the 192 px icon, the home
page data, the trails and the pages that must carry no data. `home.spec.ts` covers the new block.
`language.spec.ts` runs axe on the home page and `a11y.spec.ts` on "All pieces" and the content
pages. `bundle-size.spec.ts` shows the budgets hold
(SC-005).

## By hand before the release (developer)

These use two outside websites, so they are not part of the automated run (research R10). They
need the page source, not a public address: open the page on the local server, "View page source",
copy all. The addresses inside the data then start with the local origin (`http://localhost:3001`);
a remark from the tools about that address (for example that the logo cannot be fetched) is
expected locally and is re-checked on the live site after the release.

1. **Rich Results Test** (`https://search.google.com/test/rich-results`, tab "Code"): paste the
   source of the local `/he`, `/en`, one category page, one product page and `/he/pages/about`.
   Expected:
   - home: "Organization" detected, 0 errors;
   - category and content page: "Breadcrumbs" detected, 0 errors;
   - product: "Breadcrumbs" and the product item(s) detected, 0 errors. Warnings about optional
     product fields (for example shipping details, return policy, reviews) are expected and were
     there before this feature: the product data is unchanged (FR-012).
   - The tool has no "site name" item; that is expected (next step).
2. **Schema Markup Validator** (`https://validator.schema.org`, "Code snippet"): paste the same
   sources. Expected: `WebSite` (name, alternateName, url) and `OnlineStore` (with `founder`
   `Person`) on the home pages, `BreadcrumbList` on the inner pages, `Product` on the product
   page; 0 errors, 0 warnings for the new objects.
3. **View source of the home page**: the business number does not appear anywhere; with empty
   social links there is no `sameAs`.
4. **Titles and descriptions**: open the pages of the table in
   [plan.md](./plan.md#proposed-wording-for-the-owners-approval) in both languages and compare
   the browser tab title and `<meta name="description">` with the approved wording.
5. **Preview**: paste a local page's source into any Open Graph preview tool, or after the
   release share the home link and the About link in WhatsApp: the preview shows the new title
   and description (WhatsApp keeps an old preview of a link for a while).
6. **The home block** at 375 px and 1280 px, Hebrew and English: last section before the footer,
   heading, two paragraphs, link to About; reads right-to-left in Hebrew and left-to-right in
   English; no sideways scroll at 320 px.
7. **Icons**: view source of any page: three `rel="icon"` links (ico, 32, 192), the Apple touch
   icon and the manifest; the tab icon looks as before.

## What the owner checks at the Phase D gate

1. The home page's browser tab says "בובות סרוגות ויצירות צמר בעבודת יד · היצירות של אביבה"; the About page's
   says "עלינו · אביבה שמואל · היצירות של אביבה". The About page's heading is still "עלינו".
2. At the bottom of the home page, above the green footer: the new heading and paragraph, in
   Hebrew and in English.
3. "כל היצירות" shows the small line "דף הבית › כל היצירות" at the top.
4. The new section 20 of `docs/launch-checklist.md` and chapter 17 of `docs/owner-guide-he.md`
   read clearly.

## After the release (owner and developer, `docs/launch-checklist.md` section 20)

1. Rich Results Test, tab "URL", with `https://avivascrafts.com/he` and one product page: 0
   errors (SC-003 on the live site).
2. `curl -sI https://avivascrafts.com/` still answers `307` with `location: …/he`; `/robots.txt`
   and `/sitemap.xml` are unchanged (FR-022).
3. The Search Console steps, the Business Profile and the social links (owner).
4. After 4 and 8 weeks: the checks of SC-007 (not a pass/fail test).
