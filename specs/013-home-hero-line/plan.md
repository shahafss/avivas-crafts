# Implementation Plan: New home page hero (one search line and a button)

**Branch**: `013-home-hero-line` | **Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/013-home-hero-line/spec.md` (approved 2026-12-03)

## Summary

A visual and wording change to one component, built on top of 012's uncommitted work:

1. **Hero copy** (US1, US2): `HomeHero` drops the shop name and the dark bottom band. It shows the
   new `h1` line ("בובות ויצירות סרוגות בעבודת יד" / "Handmade crocheted dolls and more") and the
   sage "לכל היצירות" / "See all pieces" button to `/{locale}/shop`, in one copy box: centred at
   the bottom on phones (in the grid flow), at the top left from 640 px in both languages
   (absolute, logical properties with a `:dir(rtl)` swap) (research D1, D4).
2. **Readability** (US3): a soft blurred `::before` shadow behind the copy box (black 0.5 on phones,
   0.3 from 640 px) instead of a band (D2); an automated contrast measurement on the real photo at
   seven widths in both languages (D5). Unused CSS from the old band goes (D3).
3. **Docs and tests**: storefront.md (§1, §3.1–§3.3, §4, §7.28, §7.35, §8, §10, §11, §13, §14), the owner guide, the
   home E2E tests and two unit tests updated (D6, D7).

## Technical Context

**Language/Version**: TypeScript 6 (strict), Node 24.

**Primary Dependencies**: Next.js 16 (App Router), next-intl, Tailwind CSS 4. No new dependency
(`sharp`, already a dependency, decodes the screenshot in the contrast test).

**Storage**: none ([data-model.md](./data-model.md)).

**Testing**:
- Vitest unit: `design-tokens` (drop `--scrim-large`), `seo-wording` (search words in the hero
  line, both languages)
- Playwright E2E: `tests/e2e/home.spec.ts` (hero text and weight, place on phone and computer in
  both languages, button, no bottom band, shadow, no sideways scroll, contrast at 320–1920 px on
  `chromium-desktop`); `tests/e2e/seo.spec.ts` re-run unchanged
- `pnpm verify`; `pnpm build` before Playwright; one spec file at a time locally, the full run in CI

**Target Platform**: Render web service; evergreen browsers (iOS Safari 16+; `:dir()` is supported
from Safari 16.4 and is already used by the drawers); mobile-first.

**Project Type**: web application (single Next.js project).

**Performance Goals**: no new photo, font, script or request. The hero photo stays the page's
largest element, loaded first. A blurred pseudo-element is a small paint cost, once.

**Constraints**: logical CSS only (`check:css`, lint); all text from both message files; no
sideways scroll at 320 px; §10 budgets hold (the phone hero download stays under 200 KB).

**Scale/Scope**: one server component, one page call site, one CSS block, two message keys per
language, about eight tests, four documents.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| I. Hebrew-first, bilingual | New texts in `he.json` and `en.json`; Hebrew RTL page and English LTR page both get the top-left place by design, written with logical properties and a `:dir(rtl)` rule (D1), not a mirrored page | Pass |
| II. Non-technical owner | No admin change; the owner guide says the line is fixed text and how to ask for a change | Pass |
| III. Frictionless guest shopping | A new one-tap path from the first screen to all pieces; mobile-first layout | Pass |
| IV. Security | No input, no data, no new dependency; the CSP is unaffected (no `style` attribute in markup; the contrast test sets `element.style` from script in the test browser only) | Pass |
| V. Simplicity | One component and CSS block; dead CSS and the unused token removed (D3) | Pass |
| VI. Tested critical paths | Not a critical path; home tests updated and the contrast measured automatically | Pass |
| VII. Privacy | Nothing stored or sent | Pass |

Accessibility (Product Constraints, WCAG 2.1 AA over photos): the computer line (34 px) is large
text and is measured at 3:1 or better. The phone heading (20 px, weight 600, 4.13:1 measured)
passes only if weight 600 counts as bold, so it is recorded as **one accepted owner exception**
(Q1, 2026-12-03), the same way as feature 007's banners, in storefront.md §3.1 and §3.3. No
Complexity Tracking entry.
**Amended 2026-12-04**: the automated measurement found under 3:1 at 320 px (both languages), at 375 px in
Hebrew and at 640 px in English (lowest 1.91:1). The owner looked at the page and accepted it with no change; this is
recorded as an accepted owner exception in storefront.md §3.3, and the test asserts 3:1 from 900 px.

**Post-design re-check**: unchanged, all pass.

## Project Structure

### Documentation (this feature)

```text
specs/013-home-hero-line/
├── plan.md              # This file
├── research.md          # D1–D7
├── data-model.md        # No data changes
├── quickstart.md        # How to check it
├── contracts/
│   └── home-hero.md     # The component's contract
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── components/shop/HomeHero.tsx          # new props, copy box, button; no name, no bottom band
├── app/[locale]/(shop)/page.tsx          # passes title, button, href, alt
├── app/globals.css                       # .hero-copy (+ :dir(rtl), ::before shadow, 640 px rules);
│                                         # remove .scrim-band-bottom, base band layer, --scrim-large
└── i18n/messages/{he,en}.json            # shop.home.hero.title, shop.home.hero.button

tests/
├── e2e/home.spec.ts                      # hero tests rewritten + contrast test
├── e2e/seo.spec.ts                       # re-run only
├── unit/design-tokens.test.ts            # --scrim-large check removed
└── unit/seo-wording.test.ts              # search words in the hero line

docs/
├── design/storefront.md                  # §1, §3.1–§3.3, §4, §7.28, §7.35, §8, §10, §11, §13, §14
├── owner-guide-he.md                     # the line is fixed text
└── roadmap.md                            # status at the end
```

**Structure Decision**: the existing single Next.js project; no new files in `src/`.

## Complexity Tracking

No violations.
