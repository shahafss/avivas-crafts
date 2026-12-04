# Implementation Plan: Search visibility (being found on Google)

**Branch**: `012-search-visibility` | **Date**: 2026-11-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/012-search-visibility/spec.md`

## Summary

No database change, no new dependency, no new script in the browser. Four parts:

1. **Words** (US1, P1): the home title becomes "search words · shop name"; the About title gains
   the owner's name (the published seller name from Settings); every page kind gets its own fixed
   description from new `shop.meta.*` messages; link previews follow because `pageMetadata()`
   already writes them from the same values (research R5, R6, R7). The home page gains a last
   section, `shop/HomeAbout`: a heading, two short paragraphs and a link to the About page (R9).
2. **Information for search engines** (US2, P2): one new server module,
   `src/server/structured-data.ts`, builds (a) the home page's `WebSite` + `OnlineStore` data with
   the owner as `founder`, from the seller details Settings already publishes, and (b) a
   `BreadcrumbList` from the same array each page passes to its visible trail (R1, R3, R4, R8).
   The existing `JsonLd` component renders them. "All pieces" gains the visible trail too (open
   point 1 below).
3. **Icon** (US2): both layouts declare the existing 192×192 icon next to today's icons (R2).
4. **Owner documents** (US3, P3): a new section in `docs/launch-checklist.md` and a new chapter in
   `docs/owner-guide-he.md` (R12); `docs/design/storefront.md` and the roadmap updated.

Nothing is added at the bare address `/`; its 307 redirect stays (R1, R2).

## Proposed wording (for the owner's approval)

**Approved by the owner at the plan gate on 2026-11-29; reworded at the Phase D gate on 2026-11-30 and 2026-12-02** (owner: the texts said Aviva makes only dolls; dolls are her main thing, and she makes other pieces too; the wording below says so and was approved by the owner on 2026-11-30; on 2026-12-02 the owner asked to say "especially for you" (במיוחד בשבילכם) instead of "after you order" (אחרי שאתם מזמינים)). Counts are characters
including spaces, or words. Limits: home title 30–60 characters (FR-001); descriptions of home, "All pieces", About and Contact 120–160, the others 50–160
(FR-004); the home block about 80–120 words (FR-016). Message keys are in
[data-model.md](./data-model.md).

### Titles

| Page | Hebrew | English |
|---|---|---|
| Home (phrase from `shop.meta.homeTitle`, then the shop name) | בובות סרוגות ויצירות צמר בעבודת יד · היצירות של אביבה (53) | Handmade crocheted dolls and more · Aviva's Crafts (50) |
| About (page title, seller name from Settings, shop name) | עלינו · אביבה שמואל · היצירות של אביבה (38) | About · Aviva Shmuel · Aviva's Crafts (37) |

### Descriptions

| Page | Hebrew | English |
|---|---|---|
| Home | בובות סרוגות ויצירות צמר נוספות בעבודת יד מאת אביבה שמואל מנתניה: בובות רכות, דובים, ארנבים ועוד. כל יצירה נסרגת במיוחד בשבילכם ונשלחת לכל הארץ. (144) | Handmade crocheted dolls and other yarn pieces by Aviva Shmuel from Netanya, Israel: soft dolls, bears, bunnies and more, made especially for you. (146) |
| All pieces | כל הבובות, החיות ושאר היצירות הסרוגות של החנות במקום אחד, עם מחירים ולפי קטגוריות. בחרו יצירה, ואני אסרוג אותה ביד במיוחד בשבילכם. (130) | Every crocheted doll, animal and other piece in the shop in one place, with prices and by category. Choose one and I'll crochet it by hand, especially for you. (159) |
| Category (pattern; `{category}` is the category's name, at most 12 characters) | {category}: יצירות סרוגות בעבודת יד מאת אביבה שמואל. כל יצירה נסרגת במיוחד בשבילכם ונשלחת לכל הארץ. (88–99; "חיות": 93) | {category}: handmade crocheted pieces by Aviva Shmuel. Each one is crocheted especially for you and shipped across Israel. (111–122) |
| About | אני אביבה שמואל מנתניה, סבתא לארבעה נכדים ובת למשפחה של תופרות וסורגות. כאן אני מספרת איך אני יוצרת בובות צמר ויצירות סרוגות אחרות בעבודת יד. (141) | I'm Aviva Shmuel from Netanya, a grandmother of four from a family of seamstresses and knitters. Read how I make yarn dolls and other crocheted pieces by hand. (159) |
| Contact | רוצים לשאול על בובה סרוגה או על יצירה אחרת, על הזמנה או על משלוח? כתבו לי בטופס, במייל או בטלפון ואענה לכם. כאן תמצאו גם את פרטי העסק והכתובת בנתניה. (149) | A question about a crocheted doll or another piece, an order or delivery? Write to me through the form, by email or by phone. My business details are here too. (159) |
| Privacy policy | מדיניות הפרטיות של החנות: איזה מידע נאסף כשמזמינים, לשם מה הוא משמש, כמה זמן הוא נשמר, למי הוא מועבר ומה הזכויות שלכם. (118) | The shop's privacy policy: what data is collected when you order, why, how long it is kept, who receives it, and your rights. (125) |
| Terms | תקנון האתר והמכירה: מי המוכרת, מוצרים שנעשים בהזמנה, מחירים, אופני תשלום, משלוח ואיסוף. (87) | Terms of use and sale: who the seller is, made-to-order pieces, prices, payment methods, delivery and pickup. (109) |
| Cookie policy | מדיניות העוגיות: מה האתר שומר במכשיר שלכם, לשם מה כל פריט משמש וכמה זמן הוא נשאר. (81) | Cookie policy: what the site stores on your device, what each item is for and how long it stays. (96) |
| Shipping and returns | משלוח ואיסוף, זמני הכנה, ביטול עסקה לפי חוק הגנת הצרכן, דמי ביטול, החזר כספי ומה עושים אם מוצר הגיע פגום. (105) | Delivery and pickup, preparation times, cancelling an order under the Consumer Protection Law, cancellation fees, refunds and faulty items. (139) |
| Accessibility | הצהרת הנגישות של האתר: התקן שהאתר נבנה לפיו, מה נעשה כדי שכל אחד ואחת יוכלו להזמין, ואיך מדווחים על בעיית נגישות. (113) | The site's accessibility statement: the standard the site is built to, what was done so that everyone can order, and how to report a problem. (141) |

### The home page "about the shop" block

| Part | Hebrew | English |
|---|---|---|
| Heading | בובות סרוגות ויצירות צמר בעבודת יד מאת אביבה שמואל (9 words, 50 characters) | Handmade crocheted dolls and more by Aviva Shmuel (8 words, 49 characters) |
| Paragraph 1 | נעים להכיר, אני אביבה שמואל, סבתא לארבעה נכדים מנתניה ובת למשפחה של תופרות וסורגות. כאן תמצאו את מה שאני סורגת בעצמי: בעיקר בובות צמר וחיות, דובים, ארנבים, קופים ועוד, ולצדן יצירות סרוגות אחרות. כל יצירה היא עבודת יד, לולאה אחרי לולאה, בסבלנות ועם תשומת לב לפרטים הקטנים. (47 words) | Nice to meet you. I'm Aviva Shmuel, a grandmother of four from Netanya, Israel, from a family of seamstresses and knitters. Here you'll find what I make myself: mostly crocheted dolls and animals (bears, bunnies, monkeys and more), along with other crocheted pieces. Each one is handmade, stitch by stitch, with patience and attention to small details. (57 words) |
| Paragraph 2 | כל יצירה אני סורגת במיוחד בשבילכם, ולכל אחת יש אופי משלה. הבובות רכות ונעימות לחיבוק ונסרגו כדי שישחקו בהן, ובובות סרוגות, כמו שאר היצירות, הן גם מתנה מיוחדת ליום הולדת, לחג או סתם כדי לשמח מישהו אהוב. אני שולחת לכל הארץ, ואתם מוזמנים לכתוב לי בכל שאלה. (50 words) | I crochet every piece especially for you, and each has its own character. My yarn dolls are soft, cuddly and made to be played with, and every piece makes a special gift for a birthday, a holiday, or just to make someone you love smile. I ship across Israel, and you're welcome to write to me with any question. (63 words) |
| Text total | 94 words | 116 words |
| Link to the About page (an addition, kept by the owner; research R9) | עוד עליי ועל הדרך שלי (5 words) | More about me and my story (6 words) |

Required words (FR-016): the Hebrew paragraphs contain "בובות סרוגות", "בובות צמר", "עבודת יד",
"אביבה שמואל" and "נתניה"; the English ones "crocheted dolls", "yarn dolls", "handmade", "Aviva
Shmuel" and "Netanya". FR-007: the Hebrew home title and description and the About title and
description together contain "בובות", "סרוגות", "עבודת יד", "צמר" and "אביבה שמואל".

## Decisions taken at the plan gate (2026-11-29)

The owner approved the plan and the wording as planned.

1. **"All pieces" trail** (research R8). The page shows no "Home › All pieces" line today, and the
   spec says the data must state the trail the visitor sees. **Decided**: add the small visible
   line (as category pages have) and state it.
2. **The link under the home block** (research R9): **kept**.
3. **"Yarn dolls" in English** for "בובות צמר" (research R13): **"yarn dolls" stays**.
4. **How SC-003 is checked** (research R10): Google's Rich Results Test has no "site name" item, so
   the site name is checked with the general validator (`validator.schema.org`), and the Rich
   Results Test checks the business, the trail and the product. **SC-003 and the Independent Test
   of User Story 2 in spec.md were amended to say this.**

Seen on the live site, not part of this feature: the English About page and the English Contact
intro still hold the "[to be completed…]" placeholder text; the legal pages still open with the
draft notice. The About page in English is one of the pages this feature points search engines at,
so its text is worth writing (owner task, in the admin area).

## Technical Context

**Language/Version**: TypeScript 6 (strict), Node 24.

**Primary Dependencies**: Next.js 16 (App Router, `generateMetadata`), next-intl 4, Tailwind CSS 4.
No new dependency.

**Storage**: PostgreSQL, read only: the single `shop_settings` row the pages already load. No
schema change, no migration. See [data-model.md](./data-model.md).

**Testing**:
- Vitest unit: new `structured-data.test.ts` and `seo-wording.test.ts`; `seo.test.ts` and
  `brand-assets.test.ts` extended; `i18n-parity.test.ts` covers the new keys as is
- Playwright E2E: `seo.spec.ts` (desktop project only, as today) rewritten where it asserted the
  old home title and shared description, and extended; `home.spec.ts` gains the block;
  `a11y.spec.ts` and `bundle-size.spec.ts` re-run unchanged
- By hand: Google's Rich Results Test and the Schema Markup Validator (research R10,
  [quickstart.md](./quickstart.md))
- `pnpm verify`; `pnpm build` before Playwright; one spec file at a time locally, the full run in CI

**Target Platform**: Render web service behind Cloudflare; evergreen browsers; mobile-first.

**Project Type**: web application (single Next.js project).

**Performance Goals**: no new query (pages already call `getSettings()`); under 1 KB of inline
JSON per page; no client JavaScript; first-load budgets of §10 unchanged (SC-005).

**Constraints**:
- Strict CSP unchanged: JSON-LD is a data block, not a script that runs (research R11); no `style`
  attribute; logical CSS properties only (`pnpm check:css`).
- Every new text from the message files in Hebrew and English (constitution I); RTL/LTR; WCAG 2.1
  AA (the block is `ink` on `paper`, 18.9:1, §3.1; the link is at least 44 px tall).
- Sitemap, `robots.txt`, canonical addresses and language-version links untouched (FR-022).
- The business number never appears (FR-010; constitution VII exception).
- Stated limit: the 30–60 character rule for the home title (FR-001) is checked with the shipped
  shop names. The shop name is the owner's (up to 60 characters in Settings) and the title
  follows it, so a much longer name would make the title longer than 60 (research R6).

**Scale/Scope**: 1 new server module, 1 new component, 12 changed source files (two layouts,
the home, "All pieces", category, product, content and Contact pages, `seo.ts`, the brand
accessors, `he.json`, `en.json`), 2 new and 4 changed test files, 4 documents.

## Constitution Check

*GATE: passed before Phase 0; re-checked after Phase 1 design: still passes.*

| Principle | How this plan meets it |
|---|---|
| I. Hebrew-first, bilingual | Every new text (title phrase, ten descriptions, the block's heading, paragraphs and link) has a Hebrew and an English message; `i18n-parity.test.ts` enforces both. Owner-written text on `/en` (category, page and product names, seller name, address) uses the existing `pick()` fallback to Hebrew. The block uses logical properties and reads right-to-left in Hebrew, left-to-right in English. |
| II. Non-technical owner | No new admin field (FR-017). The Hebrew guide gains a plain chapter; the checklist gains the Google steps in order. |
| III. Guest shopping / mobile-first | Nothing is added between a visitor and "order placed". The block is the last section of the home page, phone-first, no sideways scroll at 320 px. |
| IV. Security by design | **A03 injection**: JSON-LD is serialised with `JSON.stringify` and `<` is escaped by the existing `JsonLd` component, so owner-written text cannot break out of the tag; a unit test covers a name containing `</script>`. **A05 misconfiguration**: no CSP, header or cookie change; no new origin. **A01**: no new route, action or admin surface. **A02/A04/A07/A08/A10**: not touched (no secrets, auth, uploads, deserialisation or outbound requests). **A06**: no new dependency. **A09**: nothing to log. No card data. |
| V. Simplicity and low cost | One pure module and one small component; fixed wording in the message files; no service, no dependency, no database change. Complexity Tracking is empty. |
| VI. Tested critical paths | Language switching and the order flow are not changed; their tests keep passing. New behaviour has unit and E2E checks (research R10). |
| VII. Privacy and legal | No cookie, tracker, analytics or third-party request (FR-020). The personal details in the business data are exactly those the footer of the same page already shows; nothing new is published, and placeholders are left out. The business number is never read by the new module and a test proves it is absent (exception of 2026-11-20). Search Console and Business Profile are the owner's own accounts and receive no visitor data from the site. |
| Product constraints | "Pages SHOULD be indexable by search engines and shareable with a proper preview" is what this feature improves. WCAG 2.1 AA kept (axe run on the home page). Prices, shipping and images untouched. |
| Development workflow | `docs/design/storefront.md` updated in this branch (new §7.35; §1, §3.3, §6, §7.7, §8.1, §8.14, §11, §14); the roadmap row exists and its status is updated at the end; `specs/001` and earlier contracts are not edited (this feature's contracts state what they replace); no git actions by tooling. |

No violations; Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/012-search-visibility/
├── spec.md
├── plan.md              # this file (includes the proposed wording)
├── research.md          # R1–R13
├── data-model.md        # settings fields read, message keys, the two data shapes
├── quickstart.md
├── contracts/
│   ├── metadata.md          # titles, descriptions, previews, icons (replaces rows of 008)
│   ├── structured-data.md   # WebSite + OnlineStore, BreadcrumbList, which pages, checks
│   ├── home-about.md        # the home block and the "All pieces" trail (UI)
│   └── owner-docs.md        # what the checklist section and the guide chapter must contain
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source code (repository root)

```text
src/
├── app/
│   ├── [locale]/layout.tsx                          # 192 icon (R2)
│   ├── admin/layout.tsx                             # 192 icon (R2)
│   └── [locale]/(shop)/
│       ├── page.tsx                                 # home title + description, site data, HomeAbout
│       ├── shop/page.tsx                            # description, visible trail + trail data
│       ├── category/[slug]/page.tsx                 # description (pattern), trail data
│       ├── product/[slug]/page.tsx                  # trail data (Product data untouched)
│       ├── pages/[slug]/page.tsx                    # descriptions, About title, trail data
│       └── contact/page.tsx                         # description, trail data
├── components/shop/
│   ├── HomeAbout.tsx                                # new (R9)
│   └── JsonLd.tsx                                   # reused, unchanged
├── i18n/messages/{he,en}.json                       # shop.meta.*, shop.home.about.*
├── lib/brand/index.ts                               # icon192(), icon512()
└── server/
    ├── seo.ts                                       # clampDescription (R7)
    └── structured-data.ts                           # new: sellerName, siteGraph, breadcrumbList
tests/
├── unit/{structured-data,seo-wording}.test.ts       # new
├── unit/{seo,brand-assets}.test.ts                  # extended
└── e2e/{seo,home}.spec.ts                           # updated and extended
docs/
├── design/storefront.md
├── launch-checklist.md
├── owner-guide-he.md
└── roadmap.md
```

**Structure Decision**: the existing single Next.js project. Metadata stays in each page's
`generateMetadata` with the shared helpers in `src/server/seo.ts`; the new structured-data builders
are pure functions in one server module so they are unit-tested without a browser.

## Complexity Tracking

No violations to justify.
