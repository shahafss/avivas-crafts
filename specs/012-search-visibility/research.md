# Research: Search visibility

Decisions for the plan. Each one names what was chosen, why, and what else was considered. Section
numbers (§) are `docs/design/storefront.md`. "Google's documentation" means the Search Central
pages read on 2026-11-26; the sentences quoted are theirs.

Sources read:

- Site names: `developers.google.com/search/docs/appearance/site-names`
- Favicon: `developers.google.com/search/docs/appearance/favicon-in-search`
- Redirects: `developers.google.com/search/docs/crawling-indexing/301-redirects`
- Title links and snippets: `…/appearance/title-link`, `…/appearance/snippet`
- Structured data: `…/structured-data/organization`, `…/local-business`, `…/breadcrumb`,
  `…/sd-policies`, `…/search-gallery`, `…/product-snippet`, `…/merchant-listing`
- Rich Results Test help: `support.google.com/webmasters/answer/7445569`

Facts checked on the live site on 2026-11-26 (`avivascrafts.com`): `/` answers 307 to `/he`; the
footer and the Contact page show the seller name "אביבה שמואל" (English "Aviva Shmuel"), the
address "בן צבי 120/18, נתניה" (no English address, so the Hebrew one shows on `/en`), an email
address and a phone number; no social link is set; the categories are "מומלצות" and "חיות".

## R1. Site name: the data goes on `/he` and `/en`; nothing is added at the bare address

- **Decision**: the home page in each language carries a `WebSite` object (R3) whose `url` is the
  bare address `${APP_ORIGIN}/`. Nothing is served at `/` itself, and the redirect stays a 307.
- **Rationale**:
  - Google's documentation says the site-name data "must be on the home page of the site", meaning
    "the domain or subdomain level root URI", and that `url` is "the canonical home page of your
    site's domain". It also says: "If your page redirects to a page that's visible to Googlebot,
    the site name will reflect the redirect target." Googlebot sends no `NEXT_LOCALE` cookie, so
    for Google `/` always leads to `/he`, which is crawlable. So the name is read from `/he`.
  - The status code: 307 is a temporary redirect. Google "follows the redirect, but the indexing
    pipeline doesn't use the redirect as a signal that the redirect target should be canonical".
    That is the behaviour wanted here: `/` stays the address of the home page, and its content is
    the Hebrew home page. A permanent redirect (308) would be wrong for the site too, because the
    target depends on the visitor's saved language (`src/proxy.ts`), and browsers remember
    permanent redirects.
  - Google also reads `og:site_name`, the `<title>`, headings and other home page text. After this
    feature they all agree: `og:site_name` and the `h1` are the shop name, and the title ends with
    it.
  - Site names are not supported per folder ("does not support site names at the subdirectory
    level"), so `/en` cannot have its own name in Google. The English name is given as
    `alternateName` on `/he` (FR-008), and `/en` carries the mirrored object for consistency and
    for other search engines.
- **Alternatives**: serving a real page at `/` (rejected: it would duplicate the Hebrew home page
  and change the canonical and language-version addresses, which FR-022 forbids); changing 307 to
  308 (rejected, see above); a `WebSite` object on every page (not needed: Google reads it from the
  home page only).
- **What stays outside the site's control**: Google decides whether and when to show the name
  ("a few days to a few weeks"). The owner's Search Console step "request indexing" for `/he`
  speeds it up (FR-018).

## R2. Favicon: the root redirect is fine; one more `<link rel="icon">` for the 192 px file

- **Decision**: both layouts that declare icons today (`src/app/[locale]/layout.tsx` and
  `src/app/admin/layout.tsx`) add a third entry to `icons.icon`, after the two existing ones:
  `{ url: icon192(), type: 'image/png', sizes: '192x192' }`, which renders
  `<link rel="icon" href="/brand/icon-192.<hash>.png" type="image/png" sizes="192x192">`.
  `icon192()` is a new accessor in `src/lib/brand/index.ts` that reads the existing `icons` entry
  of width 192 from `src/lib/brand/manifest.json` (it throws when the entry is missing, like
  `logoSrc`). No file is generated or changed; `/favicon.ico`, the 32 px PNG, the Apple touch icon
  and the web manifest stay as they are.
- **Rationale**: Google's documentation: the `<link>` goes in "the header of your home page";
  "Googlebot must be able to crawl the home page, follow any redirects from there to the page where
  the favicon is specified, and Googlebot-Image must be able to crawl the favicon file". So the
  307 from `/` to `/he` is covered by Google's own wording. The icon must be square, at least
  8×8 px, and "we recommend using a favicon that's larger than 48x48px". Today's largest
  `rel="icon"` file is 48 px. Google also accepts `rel="apple-touch-icon"`, so the 180 px file is
  already a candidate; the 192 px PNG adds a large icon under plain `rel="icon"`, the form
  Google's own examples use, and is what FR-015 and SC-004 ask for. "The favicon URL must be stable": the file name carries a content hash and only
  changes when the logo changes. Google supports "one favicon per site" (per host name), so one
  declaration serves both languages. Browsers pick a tab icon by `sizes`, so the tab icon does not
  change.
- **Alternatives**: replacing the 32 px PNG (rejected: FR-015 says "next to, not instead of");
  declaring the 512 px file too (not needed; 192 is already well above the recommendation and is
  the size FR-015 names).
- **Outside the site's control**: the globe icon most likely means Google has not processed the
  icon yet (the files are valid and reachable). Updates take "several days to several weeks".

## R3. Schema types: `WebSite` + `OnlineStore` with a `Person` as founder, in one `@graph`

- **Decision**: the home page (`/he`, `/en`) renders one JSON-LD script with
  `"@graph": [WebSite, OnlineStore]` (exact shape: [contracts/structured-data.md](./contracts/structured-data.md)).
  - `WebSite`: `@id` `${O}/#website`, `url` `${O}/`, `name` (shop name in the page's language),
    `alternateName` (the other language's name; left out when missing or equal), `inLanguage`,
    `publisher` → the store's `@id`.
  - `OnlineStore` (`@id` `${O}/#organization`): `name`, `alternateName`, `url`, `logo`, `founder`
    (`Person` with `name` = the published seller name, R5), `address` (`PostalAddress`), `email`,
    `telephone`, `sameAs` (the saved social links). Every detail that is not set is left out (R4).
- **Rationale**:
  - Google's Organization page: "we recommend using the most specific schema.org subtype of
    Organization… if you have an ecommerce site, then we recommend using the OnlineStore subtype";
    `LocalBusiness` is for "a local business, for example a restaurant or a physical store". The
    shop is a home-based sole trader with no storefront or opening hours, so `OnlineStore` is the
    honest type. The published address still fits: `address` is "the address (physical or mailing)
    of your organization".
  - "There are no required properties"; the recommended ones used here are `name`,
    `alternateName`, `url`, `logo`, `address`, `email`, `telephone`, `sameAs`. Placement: "on your
    home page"; "You don't need to include it on every page".
  - The business's `name` is the shop's name, the name customers know and the footer's heading;
    the published seller name under it is the person, so it is stated as the `founder`.
  - `founder` is a schema.org property of `Organization` that Google's page does not list. It is
    valid, harmless, and it is how FR-009's "the owner as a person by her full name" is stated.
  - Policy: "Don't mark up content that is not visible to readers of the page." Everything in the
    object is visible on the home page: the shop name (h1, header), the seller name, address, email
    and phone (footer), the social links (footer), the logo (header; the icon is the same mark),
    and the owner's name again in the new home block.
  - Logo: "The image must be 112x112px, at minimum" and crawlable. The 512×512 PNG icon
    (`/brand/icon-512.<hash>.png`, the yarn mark on cream) is used: it is square, opaque and
    readable small. New accessor `icon512()` beside `icon192()`.
  - Address: Settings holds the address as one line of text per language, not as separate fields.
    The whole line goes into `streetAddress`, plus `addressCountry: "IL"` (the shop sells and
    ships within Israel only; not a personal detail). Splitting the line at a comma into street and
    town was rejected: it guesses at owner-written text.
- **Alternatives**: `LocalBusiness` (rejected above; it also requires opening hours to be useful
  and invites a map listing of a home address, which is the Google Business Profile's job, where
  the owner can hide the address); plain `Organization` (less specific than Google recommends);
  `legalName` (left out: the site publishes a seller name, not a statement about legal form);
  `taxID`/`vatID` (forbidden, R4).

## R4. Seller details come from Settings; placeholders count as "not set"; never the business number

- **Decision**: one new server module, `src/server/structured-data.ts`, builds the objects from the
  settings row the pages already load (`getSettings()`); no new query and no new Settings field.

  | Detail | Settings field(s) | Shown publicly today | Left out when |
  |---|---|---|---|
  | Shop name | `shopNameHe`, `shopNameEn` (`shopNameFor`) | header, h1, footer | never (Hebrew is required) |
  | Seller name (the owner) | `businessNameHe`, `businessNameEn` | footer, Contact | it equals the seed placeholder (R5) |
  | Address | `businessAddressHe`, `businessAddressEn` | footer, Contact | it equals the seed placeholder |
  | Email | `businessEmail` | footer, Contact | it equals the seed placeholder |
  | Phone | `businessPhone` | footer, Contact | it equals the seed placeholder |
  | Social links | `socialInstagramUrl`, `socialFacebookUrl`, `socialTiktokUrl` | footer (`SocialLinks`) | `null`; no link at all → no `sameAs` property |
  | Logo | `src/lib/brand/manifest.json` (not Settings) | header, tab icon | never |

  The placeholders are the values in `src/lib/seed-placeholders.ts` (`SEED_PLACEHOLDERS`), the same
  list the admin home uses to say "still to complete". English values use the existing `pick()`
  rule (English when filled, else Hebrew).
- **Business number**: `businessRegNumber` is never read by this module. A unit test builds the
  data from a settings row with a distinctive number and checks the serialised output does not
  contain it (FR-010; constitution VII, exception of 2026-11-20).
- **Rationale**: FR-009/FR-010 allow only what the footer and the Contact page already show, and
  those read exactly these fields. Treating a placeholder as "not set" keeps "שם העסק (להשלמה)" out
  of Google on a fresh install or a test database. The live site has real values for all four.
- **Known small gap**: the footer prints a placeholder as it is, while the data leaves it out or
  falls back to the Hebrew value. So on a shop whose details are half filled (for example a real
  Hebrew seller name and the English placeholder), the footer and the data can differ on `/en`.
  The live shop has real values, and the admin home already asks the owner to complete them.
- **Alternatives**: reading the rendered footer (fragile); new Settings fields for street, town and
  postcode (rejected: FR-017 and the assumption "does not ask the owner for new details").

## R5. The owner's name: the published seller name, in the About title and the `Person`

- **Decision**: a helper `sellerName(settings, locale)` in `src/server/structured-data.ts` returns
  the published seller name (`businessNameHe`; on `/en`, `businessNameEn` when filled and not the
  placeholder, else the Hebrew name) or `null` when the Hebrew name is the placeholder. It feeds:
  - the About page's `<title>`: `"{page title} · {seller name}"`, to which the layout adds
    `" · {shop name}"` as on every page. Live result: "עלינו · אביבה שמואל · היצירות של אביבה"
    (38 characters) and "About · Aviva Shmuel · Aviva's Crafts" (37). The link-preview title is
    the same without the shop name ("עלינו · אביבה שמואל"), following the existing rule. With no
    seller name the title is the page title alone, as today;
  - `founder.name` in the home page data (R3).
  The visible heading (`h1`) and the breadcrumb keep `page.title.text`; only `generateMetadata` in
  `src/app/[locale]/(shop)/pages/[slug]/page.tsx` changes, and only for the slug `about`.
- **Where the name comes from in both languages**: Settings → "פרטי העסק" → business name, which
  the owner filled with her own name as a sole trader: "אביבה שמואל" and "Aviva Shmuel" (seen on
  the live footer, 2026-11-26). That matches the spec's assumed English spelling.
- **In the fixed wording** (descriptions and the home block) the name is written out as part of
  the sentences, in both languages (FR-017: fixed wording). A unit test keeps the two in step: the
  Hebrew wording contains "אביבה שמואל" and the English "Aviva Shmuel".
- **Rationale**: the spec's assumption says the owner's name comes "from the seller details the
  site already publishes", and the edge case says titles follow Settings without a release.
- **Limit, recorded**: this treats the published business name as a person's name. That is true
  for a sole trader. If the business name ever becomes a company name, the `Person` and the About
  title need a look (a one-line change).
- **Alternatives**: a fixed message `ownerName` for the title and the `Person` (rejected: a second
  source for a detail Settings already holds); changing the About page's stored title to include
  the name (rejected: FR-002 keeps the visible heading).

## R6. Home title and its link preview: a deliberate change to contract 008

- **Decision**: the home page's `generateMetadata` returns `title: t('homeTitle')`, so the layout's
  template gives `"{phrase} · {shop name}"`: "בובות סרוגות ויצירות צמר בעבודת יד · היצירות של אביבה" and
  "Handmade crocheted dolls and more · Aviva's Crafts" (53 and 50 characters; FR-001 allows 30–60). Its
  `og:title` and `twitter:title` are that same full title.
- **Change to `specs/008-post-launch-fixes/contracts/metadata.md`**: its row says "`og:title`: the
  page title (without the ' · shop name' suffix); home: the shop name". From 012 the home page's
  `og:title` is the full new home title (phrase, then shop name). FR-006 requires the preview to
  carry the new title; the full form is used on the home page because WhatsApp shows `og:title`
  and not `og:site_name`, so the phrase alone would drop the shop's name from the preview. Every
  other page keeps the 008 rule (page title without the suffix). The 008 file is a past record and
  is not edited; [contracts/metadata.md](./contracts/metadata.md) of this feature states what it
  replaces.
- **Tests that asserted the old rule** (`tests/e2e/seo.spec.ts`: "the title and og:title are the
  shop name alone", "the home page description is the new default message") are rewritten.
- **Length when the owner renames the shop**: the phrase is fixed (22 and 24 characters), the shop
  name is the owner's (up to 60 characters in Settings). The 30–60 rule is tested with the shipped
  shop names. Google has "no limit on how long a `<title>` element can be"; a longer name only
  means Google may shorten the line.
- **Alternatives**: `title.absolute` (not needed, the template already gives the right order).

## R7. Descriptions: fixed messages under `shop.meta`, one per page kind

- **Decision**: new message keys in `src/i18n/messages/he.json` and `en.json`:
  `shop.meta.homeTitle` and `shop.meta.description.{home, allPieces, category, about, contact,
  privacy, terms, cookies, shippingReturns, accessibility}`. `category` takes `{category}`. Each
  page's `generateMetadata` passes its own description to the existing `pageMetadata()` (which
  already writes `description`, `og:description` and `twitter:description` from one value, so the
  preview follows by construction, FR-006). The content pages route maps its slug to the key
  (`shipping-returns` → `shippingReturns`).
- **`common.meta.description` stays** as the layout's default for the pages that have no
  description of their own: search, checkout, order, "not found" (FR-013: nothing about them
  changes). No listed public page uses it any more.
- **Length rule**: a small pure helper `clampDescription(text, max = 160)` in `src/server/seo.ts`
  returns the text unchanged when it fits, else cuts at the last space at or before `max − 1`
  characters and adds "…". Only the category description goes through it. With today's limit of 12
  characters for a category name (`CATEGORY_NAME_MAX`) it never cuts (104–115 characters in Hebrew,
  131–142 in English); it is there for the spec's edge case and for a later change of that limit.
- **Lengths are counted in characters as JavaScript's `.length`** (the wording has no emoji or
  combined characters), by a unit test over the message files (R10).
- **Rationale**: Google: "Identical or similar descriptions on every page of a site aren't
  helpful"; there is "no limit on how long a meta description can be", so the 120–160 and 50–160
  ranges are the spec's own (owner amendment of 2026-11-26), not Google's.
- **Product pages** keep their description (FR-005); nothing there changes.
- **Alternatives**: descriptions derived from each content page's own text (rejected: the legal
  pages open with the "draft" notice and owner text may change; FR-017 asks for fixed wording);
  putting the shop name into the fixed descriptions through a placeholder (rejected: the length
  would then depend on Settings).

## R8. Trail (`BreadcrumbList`): built from the same array the visible trail uses

- **Decision**: `breadcrumbList({ origin, crumbs, pageUrl })` in `src/server/structured-data.ts` takes the
  page's existing `Crumb[]` (the array passed to `ui/Breadcrumbs`) and returns a `BreadcrumbList`:
  one `ListItem` per crumb with `position` (from 1), `name` (the crumb's label) and `item` (the
  crumb's `href` made absolute with `APP_ORIGIN`; for the last crumb, which has no link, the page's
  canonical address). Each page renders it with the existing `JsonLd` component, next to
  `Breadcrumbs`. Pages: category, product, the six content pages, Contact, and "All pieces".
  - The product page keeps its `Product` script untouched (FR-012) and gets a second script for the
    trail.
  - Search is `noindex`, so it gets no data although it shows a trail (FR-013). Checkout, order
    pages, the admin area and "not found" get none.
- **Rationale**: one array feeds what the visitor sees and what the search engine reads, so the
  names and order cannot differ (FR-011). Google's required properties are `position`, `name` and
  `item`; "If the breadcrumb is the last item in the breadcrumb trail, item is not required", but
  FR-011 asks for a full address on each step, so it is given.
- **"All pieces" has no visible trail today** (it was the home page's catalog until 007). FR-011
  lists it among the pages that state "the same trail the visitor sees", and Google's policy is
  "Don't mark up content that is not visible to readers of the page". **Decision (owner, plan gate 2026-11-29)**: the
  "All pieces" page gains the visible trail "דף הבית › כל היצירות" / "Home › All pieces" above its
  heading, built like the category page's (same component, same spacing), and states the same
  trail. Alternative considered and not chosen: no visible change, and "All pieces" states no
  trail (it is one click from the home page; Google then shows its address as today).
- **Devices**: Google's page says the trail in results "is available on desktop". On phones Google
  shows the site name and icon, which is R1 and R2.

## R9. The home "about the shop" block: `shop/HomeAbout`

- **Decision**: a new server component `src/components/shop/HomeAbout.tsx`, rendered by the home
  page after the shelf banner (the last child of the `data-full-bleed` root, so the footer follows
  directly). Markup and classes: [contracts/home-about.md](./contracts/home-about.md). In short:
  `<section data-testid="home-about" aria-labelledby="home-about-title">` on the white page; inside
  the 1240 px container a centred column of at most 65ch with start-aligned text; padding-block
  56 px (80 px from 900 px); an `h2` in the Section title style (§3.2: 28/1.15 → 40/1.15, 700,
  −0.01em, balanced); two paragraphs in the Prose body size (17/1.75, `ink`), 16 px apart; then a
  text link to the About page in the style of the band link (§7.30: at least 44 px tall, 18 px,
  600, underlined, directional `arrow` icon).
- **Rationale**: FR-016 asks for "a small 'about the shop' block with its own heading" that
  "follows the design system". Every value is an existing token or role, so no new token is
  needed. Start-aligned text in a centred column is how the content pages set long text (§8.9); a
  centred paragraph of 90 words would be hard to read. The block is server-rendered: no script,
  no image, no request (FR-020; §10 budget unchanged).
- **The link to the About page** is an addition beyond FR-016's literal text: the home page links
  to About only from the footer today, and a link with her story next to the paragraph helps both
  visitors and search engines reach the page that carries her name. The owner kept it at the plan gate (2026-11-29).
- **Design document**: new §7.35 `shop/HomeAbout`; §1 ("Home page" line), §3.3 (section padding),
  §8.1 (section list, texts table, acceptance) updated in the same branch.
- **Alternatives**: reusing `StatementBand` (rejected: built for one centred sentence); a peach or
  mint background (rejected: a second coloured block directly above the mint footer; the owner
  asked for "a small block", and the white page is the default surface); putting the text in a
  `Disclosure` (rejected: FR-016 wants ordinary visible text, and hidden text is weaker for search).

## R10. What is tested automatically and what is checked by hand

- **Decision**:
  - **Automated (Vitest, unit)**: the builders in `src/server/structured-data.ts` (shapes, required
    properties, absolute addresses, omissions, no business number); `clampDescription`; the wording
    rules over the message files (lengths, no duplicates, required words, block word count, the
    category pattern at 1 and 12 characters); `icon192()`/`icon512()` point at existing files.
  - **Automated (Playwright, `tests/e2e/seo.spec.ts`, desktop project only, as today)**: on the
    running site, each page kind's `<title>`, description and preview tags; the home page's JSON-LD
    parses and holds `WebSite` and `OnlineStore` with the seeded details; each trail in JSON-LD
    equals the visible trail; the product page still has its `Product`; `noindex` pages and the
    admin sign-in page have no new data; every page declares the 192 px icon and the file loads.
    `tests/e2e/home.spec.ts` gains the block (order, heading, words, link, no sideways scroll).
  - **By hand** (in [quickstart.md](./quickstart.md), before the release and again on the live
    site): Google's Rich Results Test and the Schema Markup Validator (`validator.schema.org`).
    Both are outside websites with no API for this, so they cannot be part of CI. Before the
    release they are used in "code" mode with the page source of the local build; after the
    release, with the live addresses.
- **What the Rich Results Test actually validates**: its supported types include "Breadcrumb",
  "Organization", "Merchant listings" and "Product snippet". It has no "site name" item: `WebSite`
  is not a rich result type. So SC-003's "reads the site's name" is checked with the Schema Markup
  Validator (it reads every schema.org type), and SC-003's "0 errors" in the Rich Results Test
  applies to the business (`OnlineStore` shown as Organization), the trail and the product.
  Whether Google then shows the name is watched in Search Console and in the results (SC-007).
- **Expected warnings, not errors**: the unchanged `Product` data may show optional-field warnings
  (for example shipping details, return policy, reviews). FR-012 keeps that data as it is and
  FR-014 asks for no errors; warnings are noted in the quickstart and left alone.

## R11. Security, privacy and performance of inline JSON-LD

- **Decision**: reuse `src/components/shop/JsonLd.tsx` as is. It serialises with `JSON.stringify`
  and escapes `<`, so owner-written text (shop name, category and product names, address) cannot
  close the script tag (OWASP A03).
- **CSP**: `script-src` governs scripts that run. A `type="application/ld+json"` block is data and
  is never executed, so it needs no nonce; the product page has shipped one this way since 001
  with the strict policy in place. No header or CSP change.
- **Privacy (constitution VII, FR-020)**: no cookie, no script, no request to another company; the
  data is inline text in the HTML. The personal details in it (seller name, address, email, phone)
  are exactly those the footer of the same page already prints; nothing new is published.
- **Performance**: about 0.6–0.9 KB of HTML on the home page and 0.3–0.5 KB on inner pages; no
  client JavaScript, so the first-load budgets (§10, `bundle-size.spec.ts`) are untouched.

## R12. Owner documents

- **Decision**:
  - `docs/launch-checklist.md`: a new section "20. Being found on Google (feature 012)" after
    "19. Announce", in the file's "Where / Do / Check" style, with the five steps of FR-018 in
    order: (1) Search Console: add a **Domain** property and confirm it with the TXT record at
    Cloudflare DNS; (2) submit `https://<shop domain>/sitemap.xml`; (3) URL Inspection → "Request
    indexing" for `/he` and `/en`; (4) create a Google Business Profile (as a business that
    delivers to customers, with the address hidden if she prefers; category and link to the shop);
    (5) add the shop's link to her social pages and add those pages in Settings (so they appear in
    the footer and in the business data). Plus one line: run the Rich Results Test on the live
    home page and a product page (from the quickstart).
  - `docs/owner-guide-he.md`: a new chapter "17. להופיע בגוגל" before the stopwatch drills, in
    plain Hebrew and feminine singular like the rest of the guide: what the site now does by
    itself; how to write names and descriptions of pieces and names of categories with the words
    people search for (examples: "בובת ג'ירף סרוגה" instead of "ג'ירף"; the 12-character limit for
    category names); the Search Console steps one by one; where she sees which searches show the
    shop (Performance → Queries); how long changes take (days to weeks; generic searches, months);
    that a position is not promised; why links from her social pages matter.
  - The DNS record is added by whoever manages Cloudflare for the shop; the guide says so.
- **Rationale**: FR-018, FR-019, SC-006. The site needs no verification tag or file (spec
  assumption), so nothing in the code changes for Search Console.

## R13. Wording

The proposed wording in both languages, with the count of each item, is in
[plan.md](./plan.md#proposed-wording-for-the-owners-approval). It is approved by the owner at the
plan gate before any code is written (spec assumption). Notes on choices:

- **Voice** (§1): Aviva in the first person, customers in the plural, plain sentences, no
  exclamation marks.
- **Only facts the site already states**: Netanya, grandmother of four, a family of seamstresses
  and knitters, care for small details (her About page); made after the order, "especially for
  you", soft and made to be played with, each with its own character, bears, bunnies and monkeys
  (home page texts); delivery across the country (today's description). Gift occasions are
  examples of use, not claims about the shop.
- **"צמר" in English**: "yarn dolls", not "wool dolls". In Hebrew "צמר" is the everyday word for
  any knitting yarn; in English "wool" means sheep's wool only, which may not be true of every
  piece. Kept by the owner at the plan gate (2026-11-29).
- **Legal pages**: each description lists that page's actual section topics (read on the live
  site, 2026-11-26) and promises nothing.
