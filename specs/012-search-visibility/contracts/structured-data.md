# Contract: information for search engines (JSON-LD) (012)

Research R1, R3, R4, R8, R10, R11. Builders: `src/server/structured-data.ts` (server-only, pure).
Rendering: the existing `src/components/shop/JsonLd.tsx` (`<script type="application/ld+json">`,
`<` escaped), placed inside the page component, as the product page does today.

`O` = `getEnv().APP_ORIGIN` (no trailing slash). All addresses in the data are absolute.

## Which page carries what

| Page | Data |
|---|---|
| Home `/he`, `/en` | one script: `@graph` with `WebSite` and `OnlineStore` |
| All pieces `/shop` | `BreadcrumbList`, with the new visible trail (approved at the plan gate) |
| Category `/category/{slug}` | `BreadcrumbList` |
| Product `/product/{slug}` | the existing `Product` script, unchanged (FR-012), **and** a second script with `BreadcrumbList` |
| Content pages `/pages/{slug}` (six) | `BreadcrumbList` |
| Contact `/contact` | `BreadcrumbList` |
| Search, checkout, fake-pay, return, order page, "not found", the admin area | **nothing new** (FR-013) |

## Home: `siteGraph({ origin, locale, settings })`

`/he` on the live shop gives (values from Settings; hash shortened):

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "O/#website",
      "url": "O/",
      "name": "היצירות של אביבה",
      "alternateName": "Aviva's Crafts",
      "inLanguage": "he",
      "publisher": { "@id": "O/#organization" }
    },
    {
      "@type": "OnlineStore",
      "@id": "O/#organization",
      "name": "היצירות של אביבה",
      "alternateName": "Aviva's Crafts",
      "url": "O/",
      "logo": "O/brand/icon-512.<hash>.png",
      "founder": { "@type": "Person", "name": "אביבה שמואל" },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "בן צבי 120/18, נתניה",
        "addressCountry": "IL"
      },
      "email": "<businessEmail>",
      "telephone": "<businessPhone>",
      "sameAs": ["<instagram url>", "<facebook url>", "<tiktok url>"]
    }
  ]
}
```

Rules:

1. `name` is the shop name in the page's language (`shopNameFor`); `alternateName` is the other
   language's name. On `/en` they swap. When `shopNameEn` is empty, `name` is the Hebrew name on
   both pages and `alternateName` is left out. `alternateName` is also left out when it equals
   `name` (FR-008).
2. `url` is `O/` (the bare address, research R1) on both pages. `inLanguage` is `he` or `en`.
3. `founder` is present only when `sellerName(settings, locale)` is not `null`; its `name` is that
   value (FR-009).
4. `address` is present only when the Hebrew address is not the seed placeholder.
   `streetAddress` is the address line in the page's language (`pick()`: English when filled and
   not the placeholder, else Hebrew). `addressCountry` is the constant `"IL"`.
5. `email` and `telephone` are present only when they are not the seed placeholders.
6. `sameAs` lists the saved social addresses in the order Instagram, Facebook, TikTok, skipping
   `null`; with none saved the property is absent (no empty array, US2 scenario 6).
7. No other property. In particular no `taxID`, `vatID`, `legalName` or anything read from
   `businessRegNumber` (FR-010).
8. Keys with no value are absent, never `null` or `""`.

## Trail: `breadcrumbList({ origin, crumbs, pageUrl })`

`crumbs` is the same array the page gives to `<Breadcrumbs items={…}>`; `pageUrl` is the page's
canonical address (`O/{locale}{path}`, the same value as `alternates(path, locale).canonical`).

`/he/product/giraffe` with the trail "דף הבית › חיות › ג'ירף" gives:

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "דף הבית", "item": "O/he" },
    { "@type": "ListItem", "position": 2, "name": "חיות", "item": "O/he/category/animals" },
    { "@type": "ListItem", "position": 3, "name": "ג'ירף", "item": "O/he/product/giraffe" }
  ]
}
```

Rules:

1. One `ListItem` per crumb, same order, `position` from 1, `name` = the crumb's `label` exactly
   as shown (the Hebrew text when an English page falls back to it) (FR-011).
2. `item` = `O` + the crumb's `href`; a crumb without `href` (the current page) gets `pageUrl`.
3. Each page builds its crumbs **once** and passes the one array to both `Breadcrumbs` and
   `breadcrumbList`, so the two cannot differ.
4. Trails per page: category "Home › {category}"; product "Home › [{main category}] › {product}"
   (the category step only when the product has one, as today); content page and Contact
   "Home › {page title}"; All pieces "Home › {All pieces}".

## Security

`JsonLd` escapes `<` as `<`; the builders add no HTML. A value containing `</script>` (for
example in a shop or product name) stays inside the JSON string. No nonce is needed: the block is
data, not a script that runs (research R11).

## Tests

- `tests/unit/structured-data.test.ts` (new; `@/server/env` mocked as in `seo.test.ts`):
  - `sellerName`: Hebrew; English filled; English empty → Hebrew; English placeholder → Hebrew;
    Hebrew placeholder → `null`.
  - `siteGraph`: the full example above for `he`; names swapped for `en`; no English shop name →
    no `alternateName`; each placeholder leaves its property out; no social link → no `sameAs`;
    two links → exactly those two in order; a settings row with `businessRegNumber: '123456782'`
    → the serialised output does not contain `123456782`, `taxID`, `vatID`; no `null` or `""`
    values anywhere.
  - `breadcrumbList`: two and three crumbs; absolute `item` on every step; the last step gets
    `pageUrl`; names kept verbatim.
- `tests/e2e/seo.spec.ts` (desktop project only), with real-looking seller details and one social
  link written to the settings row for the test (restored afterwards):
  - `/he` and `/en`: exactly one `script[type="application/ld+json"]`; it parses; its graph has a
    `WebSite` (name, alternateName, `url` = base URL + `/`) and an `OnlineStore` (founder name,
    address, email, telephone, `sameAs` with the one link, a `logo` that answers 200); the page
    HTML does not contain the settings row's business number;
  - with the seed placeholders (fresh `resetDb()`): no `founder`, `address`, `email`, `telephone`
    or `sameAs`;
  - a category page, a content page, `/contact`, `/shop` and a product page: the names in the
    JSON-LD trail equal the texts of the visible trail's items, in order; every `item` is absolute
    and the last equals the page's canonical link;
  - the product page still has a `Product` object with `name`, `description`, `image`, `offers`;
  - `/he/search`, `/he/checkout`, `/he/no-such-page` and `/admin/sign-in`: no
    `script[type="application/ld+json"]`.
  - escaping (OWASP A03): with a category renamed to `x</script>y` (11 characters) in the test
    database, its page's JSON-LD script still parses, the trail's last `name` is exactly that
    text, and the raw HTML nowhere contains the literal `x</script>y` (inside the script the
    `<` is written as `\u003c`; in the visible heading it is HTML-escaped).
- By hand ([quickstart.md](../quickstart.md)): Rich Results Test and Schema Markup Validator, 0
  errors (FR-014, SC-003).
