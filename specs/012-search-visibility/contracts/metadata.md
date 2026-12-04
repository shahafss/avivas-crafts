# Contract: page titles, descriptions, link previews and icons (012)

Research R2, R5, R6, R7. This file **replaces** these rows of
`specs/008-post-launch-fixes/contracts/metadata.md` (that file is a past record and is not edited):

- `<meta name="description">`: "the page's own description, else `common.meta.description`" → the
  table below.
- `og:title`: "home: the shop name" → the full home title. Every other page keeps "the page title
  without the ' · shop name' suffix".
- `<link rel="icon">`: one more entry (192×192).

Everything else in the 008 contract (`og:type`, `og:site_name`, `og:locale`, `og:url`, `og:image`,
`twitter:card`, Apple touch icon, manifest, theme colour, admin pages, tests of the image) and the
canonical and language-version links of `specs/005-english-language-switch/contracts/seo.md` are
unchanged (FR-022).

`{shop}` = `shopNameFor(settings, locale).text`. `{seller}` = `sellerName(settings, locale)`
([data-model.md](../data-model.md)). Messages are read with
`getTranslations({ locale, namespace: 'shop.meta' })`.

## Titles and descriptions per page

| Page (route file under `src/app/[locale]/(shop)/`) | `<title>` | `og:title`, `twitter:title` | Description (`description`, `og:description`, `twitter:description`) |
|---|---|---|---|
| Home (`page.tsx`) | `{homeTitle} · {shop}` | the same full title | `description.home` |
| All pieces (`shop/page.tsx`) | `{shop.allPieces.title} · {shop}` (unchanged) | unchanged | `description.allPieces` |
| Category (`category/[slug]/page.tsx`) | `{category name} · {shop}` (unchanged) | unchanged | `clampDescription(description.category with {category} = the category name in the page's language)` |
| Product (`product/[slug]/page.tsx`) | unchanged | unchanged | unchanged (FR-005) |
| About (`pages/[slug]/page.tsx`, slug `about`) | `{page title} · {seller} · {shop}`; with no seller name: `{page title} · {shop}` | `{page title} · {seller}`; with no seller name: `{page title}` | `description.about` |
| Privacy, Terms, Cookies, Shipping and returns, Accessibility (same file) | `{page title} · {shop}` (unchanged) | unchanged | `description.privacy`, `.terms`, `.cookies`, `.shippingReturns`, `.accessibility` |
| Contact (`contact/page.tsx`) | `{page title} · {shop}` (unchanged) | unchanged | `description.contact` |
| Search, checkout pages, order page, "not found" | unchanged | unchanged | unchanged (`common.meta.description`) |

- The home page returns `title: homeTitle` from `generateMetadata`; the layout's template
  (`%s · {shop}`) adds the shop name. Its preview title is built with a small helper in
  `src/server/seo.ts`, `fullTitle(title, siteName)` → `` `${title} · ${siteName}` ``, so the
  separator is written in one place beside the layout's template.
- The About title is built in `generateMetadata` only. The `h1` and the breadcrumb keep
  `page.title.text` (FR-002).
- The content pages route maps slug → message key with a typed map
  (`'shipping-returns'` → `shippingReturns`; the other five slugs are their own keys).
- A content page, category or seller name with no English text uses the Hebrew text, as the page
  itself does (`pick()`); the fixed descriptions always have both languages.

### `clampDescription(text: string, max = 160): string` (`src/server/seo.ts`)

- `text.length <= max` → `text` unchanged.
- Otherwise: cut at the last space at or before index `max − 1`, trim trailing spaces and
  punctuation (`,`, `:`, `;`, `·`), and append `…`. The result is at most `max` characters and
  never ends in the middle of a word. Pure; no dependency.

## Wording rules (checked over `he.json` and `en.json`)

1. `fullTitle(shop.meta.homeTitle, shop name)` is 30–60 characters with the shipped shop names
   (`SEED_DEFAULTS.shopNameHe` / `.shopNameEn` in `src/server/db/seed.ts`), starts with the phrase
   and ends with the shop name (FR-001, SC-002).
2. `description.home`, `.allPieces`, `.about`, `.contact`: 120–160 characters. `description.privacy`,
   `.terms`, `.cookies`, `.shippingReturns`, `.accessibility`: 50–160. `description.category` with a
   1-character and with a 12-character (`CATEGORY_NAME_MAX`) name: 50–160 (FR-004, SC-001).
3. Within one language no two of the ten descriptions are equal (the category one compared with a
   sample name), and none equals `common.meta.description` (FR-004).
4. Hebrew: `homeTitle` + `description.home` + `description.about` together contain "בובות",
   "סרוגות", "עבודת יד", "צמר" and "אביבה שמואל" (the About title adds the name from Settings on
   top) (FR-007). English: `description.home` and `description.about` contain "Aviva Shmuel".
5. `description.category` contains `{category}` exactly once, in both languages.

## Icons (every page that declares icons today: `src/app/[locale]/layout.tsx`, `src/app/admin/layout.tsx`)

In this order:

| Tag | Value |
|---|---|
| `<link rel="icon">` | `/favicon.ico`, `sizes="16x16 32x32 48x48"` (unchanged) |
| `<link rel="icon">` | `/brand/icon-32.<hash>.png`, `type="image/png"`, `sizes="32x32"` (unchanged) |
| `<link rel="icon">` | **new**: `/brand/icon-192.<hash>.png` (`icon192()`), `type="image/png"`, `sizes="192x192"` |
| `<link rel="apple-touch-icon">` | unchanged |
| `<link rel="manifest">` | unchanged |

No file is generated; `public/favicon.ico`, `public/brand/*` and `public/site.webmanifest` do not
change.

## Tests

- `tests/unit/seo.test.ts` (extended): `clampDescription` (fits → unchanged; long → at most 160,
  ends with `…`, the cut is at a word boundary; a single very long word → cut hard at `max − 1`
  plus `…`); `fullTitle`.
- `tests/unit/seo-wording.test.ts` (new): wording rules 1–5 above, plus the home block rules of
  [home-about.md](./home-about.md).
- `tests/unit/brand-assets.test.ts` (extended): `icon192()` and `icon512()` return paths of files
  that exist in `public/`, 192×192 and 512×512.
- `tests/e2e/seo.spec.ts` (desktop project only):
  - replaces "the title and og:title are the shop name alone": on `/he` and `/en` the `<title>`
    equals `fullTitle(message homeTitle, shop name)`, `og:title` equals the `<title>`, and
    `og:site_name` is the shop name;
  - replaces "the home page description is the new default message": on `/he` and `/en` the
    description equals `shop.meta.description.home`, and `og:description` equals it;
  - new, both languages: `/shop`, a category page, `/pages/about`, `/pages/privacy`, `/contact`:
    description equals the page's message (the category one with its name) and `og:description`
    equals it; the five descriptions read on one language are all different;
  - new: with a seller name saved in Settings, `/he/pages/about` has the title
    `{page title} · {seller} · {shop}`, `og:title` `{page title} · {seller}`, and its `h1` is the
    page title alone; with the seed placeholder the title is `{page title} · {shop}`;
  - a product page keeps its title and its "price · text" description (existing test extended by
    one assertion on the description);
  - the icon test (both `/he` and `/admin/sign-in`) also expects a
    `link[rel="icon"][sizes="192x192"]` whose file answers 200 with `image/png`;
  - existing tests for `og:image`, `og:url`, the raw-HTML head check and "not found" stay.
