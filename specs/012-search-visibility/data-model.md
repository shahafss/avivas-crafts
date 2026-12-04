# Data model: Search visibility

The source of truth for the whole model is the Drizzle schema in `src/server/db/schema/`. This
feature adds **no table, column or migration** and stores nothing. It reads the settings row the
pages already load and adds fixed wording to the message files.

## Read only: `shop_settings` (`src/server/db/schema/commerce.ts`)

| Field | Used for | Left out when |
|---|---|---|
| `shopNameHe`, `shopNameEn` | site name and its alternative name; business `name`; the title suffix (as today) | English empty → Hebrew is used and there is no alternative name |
| `businessNameHe`, `businessNameEn` | the owner's name: About title, `founder.name` | equals `SEED_PLACEHOLDERS.businessNameHe` / `.businessNameEn` |
| `businessAddressHe`, `businessAddressEn` | `address.streetAddress` | equals the seed placeholder |
| `businessEmail` | `email` | equals the seed placeholder |
| `businessPhone` | `telephone` | equals the seed placeholder |
| `socialInstagramUrl`, `socialFacebookUrl`, `socialTiktokUrl` | `sameAs` | `null` |
| `businessRegNumber` | **never read** by this feature (FR-010) | — |

No personal data field is added, so there is no new purpose or retention period to state
(constitution VII). The details above are already published in the footer of every page.

## Message keys (`src/i18n/messages/he.json`, `en.json`)

New, fixed wording (FR-017); the texts are in
[plan.md](./plan.md#proposed-wording-for-the-owners-approval).

| Key | Placeholders | Used by |
|---|---|---|
| `shop.meta.homeTitle` | — | home `<title>` phrase |
| `shop.meta.description.home` | — | home |
| `shop.meta.description.allPieces` | — | `/shop` |
| `shop.meta.description.category` | `{category}` | `/category/{slug}` |
| `shop.meta.description.about` | — | `/pages/about` |
| `shop.meta.description.contact` | — | `/contact` |
| `shop.meta.description.privacy` | — | `/pages/privacy` |
| `shop.meta.description.terms` | — | `/pages/terms` |
| `shop.meta.description.cookies` | — | `/pages/cookies` |
| `shop.meta.description.shippingReturns` | — | `/pages/shipping-returns` |
| `shop.meta.description.accessibility` | — | `/pages/accessibility` |
| `shop.home.about.heading` | — | `HomeAbout` h2 |
| `shop.home.about.p1`, `shop.home.about.p2` | — | `HomeAbout` paragraphs |
| `shop.home.about.link` | — | `HomeAbout` link to `/pages/about` |

Unchanged: `common.meta.description` (the layout's default, now used only by pages without their
own description: search, checkout, order, "not found").

Rules checked by `tests/unit/seo-wording.test.ts`: see [contracts/metadata.md](./contracts/metadata.md)
and [contracts/home-about.md](./contracts/home-about.md).

## Derived values (`src/server/structured-data.ts`, pure functions)

### `sellerName(settings, locale): string | null`

The published seller name in the page's language: Hebrew → `businessNameHe`; English →
`businessNameEn` when it is filled and not the placeholder, else the Hebrew name. `null` when the
Hebrew name is the placeholder.

### `siteGraph({ origin, locale, settings }): Record<string, unknown>`

The home page's data: `WebSite` and `OnlineStore` in one `@graph`. Shape and omission rules:
[contracts/structured-data.md](./contracts/structured-data.md).

### `breadcrumbList({ origin, crumbs, pageUrl }): Record<string, unknown>`

`crumbs` is the page's `Crumb[]` (`src/components/ui/Breadcrumbs.tsx`: `label`, optional `href`
starting with `/`). Output: `BreadcrumbList` with one `ListItem` per crumb (`position` from 1,
`name` = `label`, `item` = `origin + href`, or `pageUrl` for a crumb without `href`).

## Brand files (`src/lib/brand/index.ts`)

Two new accessors over the existing `manifest.json` entry `icons` (no file is added or rebuilt):
`icon192()` → `/brand/icon-192.<hash>.png`, `icon512()` → `/brand/icon-512.<hash>.png`. Each throws
when its entry is missing.
