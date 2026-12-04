# Feature Specification: New home page hero (one search line and a button)

**Feature Branch**: `013-home-hero-line`

**Created**: 2026-12-03

**Status**: Approved by the owner (2026-12-03)

**Input**: The owner's final choice of 2026-12-03 ("Yes, final"), made on the mockup page "Home
hero, round two", option כ (https://claude.ai/artifact/TLa3zvvXvyrDDsrFtJbsGZ). The mockup is the
reference for the look; the values below are the binding ones. Built on top of feature 012
(search visibility: page titles, the about block, the Rubik font), which is not yet merged; the
owner chose on 2026-12-03 to start this feature on top of 012's uncommitted work.

## Owner decisions (2026-12-03)

Agreed with the owner before this spec; binding for the plan. Colour and button names are those of
`docs/design/storefront.md` (§3.1 colours, the `soft` button is the sage pill already used on the
two home banners).

1. **The hero's heading changes.** The big shop name ("Aviva's Crafts", from Settings) leaves the
   hero. The hero's heading, still the page's only main heading, becomes one line with the words
   people search for:
   - Hebrew: "בובות ויצירות סרוגות בעבודת יד"
   - English: "Handmade crocheted dolls and more"
2. **A button under the line**: "לכל היצירות" / "See all pieces", the `soft` (sage) button, leading
   to the "All pieces" page of the same language.
3. **The photo gets lighter.** The dark band at the bottom of the hero goes away. The dark strip at
   the top, behind the see-through header, stays as it is today. The only other darkening is a
   small, soft, blurred shadow right behind the line and the button: about 30% black on computers,
   about 50% black on phones (the bottom of the phone photo has bright balls of wool).
4. **Computer**: the line (34 px, weight 600) and the button under it sit just under the header, at
   the top left, about 40 px from the photo's left edge. On the English page the same place (left
   is where English reading starts).
5. **Phone**: the line (20 px, weight 600) and the button under it sit at the bottom of the photo,
   centred, about 24 px from the bottom (owner asked for centred).
6. **Readability was measured on the real photo** (white text): computer, with the 30% shadow, at
   least 4.07:1 at the brightest point under the text; phone, bottom centred, with the 50% shadow,
   at least 4.13:1.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A first-time visitor sees at once what the shop sells (Priority: P1)

A visitor arrives on the home page, usually from a phone. Instead of the shop's name in big letters
(already in the header logo), the first thing they read on the photo is what the shop offers:
handmade crocheted dolls and other crocheted pieces. The photo itself is lighter and shows the
pieces and the maker more clearly.

**Why this priority**: it is the reason for the feature; the first screen should tell a stranger
what the shop is, in the words they would search for.

**Independent Test**: open the home page in Hebrew and in English, on a phone and on a computer;
the hero shows the new line as the page's only main heading, in the agreed place, with no dark
bottom band.

**Acceptance Scenarios**:

1. **Given** the Hebrew home page on a computer, **When** it loads, **Then** the hero shows
   "בובות ויצירות סרוגות בעבודת יד" as the page's only main heading, at the top left just under the
   header, and no dark band at the bottom of the photo.
2. **Given** the English home page on a computer, **When** it loads, **Then** the heading reads
   "Handmade crocheted dolls and more" in the same top-left place, reading left to right.
3. **Given** the home page on a phone, **When** it loads, **Then** the line and the button sit
   centred at the bottom of the photo, about 24 px above its bottom edge.
4. **Given** any home page, **When** it loads, **Then** the shop's name no longer appears in large
   letters on the photo, and it is still shown in the header logo and the footer.

---

### User Story 2 - A visitor goes straight to all the pieces from the first screen (Priority: P1)

Right under the line there is a button "לכל היצירות" / "See all pieces". A visitor who wants to
browse taps it and lands on the "All pieces" page in the same language.

**Why this priority**: the first screen had no way forward on the photo itself; the button gives
the shortest path from arrival to the pieces.

**Independent Test**: tap the button on the Hebrew and English home pages; each lands on its own
language's "All pieces" page; the button works by keyboard and shows a visible focus ring.

**Acceptance Scenarios**:

1. **Given** the Hebrew home page, **When** the visitor taps "לכל היצירות", **Then** the Hebrew
   "All pieces" page opens.
2. **Given** the English home page, **When** the visitor activates "See all pieces" with the
   keyboard, **Then** the English "All pieces" page opens, and while it had focus the button showed
   a clearly visible focus ring over the photo.

---

### User Story 3 - Text on the photo stays easy to read (Priority: P2)

Without the dark band, the line and the button rest on the photo with only a soft shadow behind
them. They must still be easy to read for everyone, in both languages, on every screen width.

**Why this priority**: removing the band trades a guaranteed dark background for a lighter look;
readability must not be lost in the trade.

**Independent Test**: measure the contrast between the white line and the brightest photo point
under it (with the shadow) at phone and computer widths, in both languages.

**Acceptance Scenarios**:

1. **Given** the hero at any width from 320 px to 1920 px, **When** the contrast of the line
   against the photo with its shadow is measured at the brightest point under the text, **Then** it
   meets the readability level set in FR-008.
2. **Given** the hero on a phone at 320 px, **When** the line is longer than the width allows,
   **Then** it wraps onto a second line, stays centred, and the page never scrolls sideways.

---

### Edge Cases

- **Narrow phones (320 px)**: the line may wrap onto two lines; it stays centred, inside the photo,
  with no sideways scroll, and the button stays under it.
- **Between phone and computer widths (640–900 px)**: the computer layout applies from 640 px (the
  width at which the hero switches to its wide photo); the line may wrap there rather than run
  under the header's elements or off the photo.
- **Very wide screens (wider than 1440 px)**: the line and the button stay about 40 px from the
  photo's left edge at every width, even where that puts them left of the header's centred column
  (owner decision Q2, 2026-12-03).
- **Larger text settings or browser zoom up to 200%**: the line wraps instead of being cut off; the
  shadow grows with the text; the button stays reachable.
- **English fallback**: the line and the button text are fixed translations in both languages, so
  there is no Hebrew fallback on the English page (unlike the shop name today).
- **The owner renames the shop in Settings**: the hero is not affected (it no longer shows the
  name); the header logo's accessible name, the footer and the search-engine data follow the new
  name as they do today.
- **The header over the hero**: its two states (see-through at the top of the page, frosted white
  bar once scrolled) work as today; the line sits under the header and is never covered by it at
  the top of the page.
- **Reduced motion**: nothing in the hero moves; no change.
- **The hero photo is replaced in the future**: the measured contrast holds only for today's photo;
  a new photo needs the same measurement before it ships (see Assumptions).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home hero's main heading MUST read "בובות ויצירות סרוגות בעבודת יד" on the Hebrew
  home page and "Handmade crocheted dolls and more" on the English home page, and MUST remain the
  page's only main heading.
- **FR-002**: Both texts (heading and button) MUST come from the translation files, with a Hebrew
  and an English entry, in the shop's voice rules (they name what the shop offers; they do not say
  the shop makes only dolls, and make no claim beyond "handmade" and "crocheted").
- **FR-003**: The hero MUST NOT show the shop's name in large letters any more. The shop's name
  MUST stay visible on the home page in the header logo and in the footer.
- **FR-004**: The hero MUST show a "לכל היצירות" / "See all pieces" button directly under the
  heading, in the `soft` (sage) style, leading to the "All pieces" page of the page's language. It
  MUST be operable by keyboard and touch, at least 44 px tall, with the same white (`on-photo`)
  keyboard focus ring as every button in a photo section (owner decision, 2026-12-03, replacing
  the earlier `ink` answer). Where a white ring cannot be shown to reach 3:1 against the photo
  around it, this is an **accepted owner exception** for all photo sections (hero and banners),
  recorded in the design document.
- **FR-005**: The hero's dark bottom band MUST be removed. The dark strip at the top behind the
  see-through header MUST stay unchanged.
- **FR-006**: A small, soft, blurred shadow MUST sit right behind the heading and the button, about
  30% black on computer layouts and about 50% black on the phone layout, so the rest of the photo
  stays light. The shadow is only as wide as the line and the button at every width; on wider
  phones it does not stretch across the photo (owner decision). No other darkening is added to the photo.
- **FR-007**: Placement:
  - Phone layout (below 640 px): heading 20 px, weight 600 (as in the mockup, owner decision Q1), with the
    button under it, centred horizontally, about 24 px above the photo's bottom edge.
  - Computer layout (from 640 px): heading 34 px, weight 600, single line where it fits, with the
    button under it; together just under the header, at the top left, about 40 px from the photo's
    left edge at every computer width (also wider than 1440 px), in both languages.
  - The heading and the button align with each other on the same side (left on computers, centred
    on phones).
- **FR-008**: (Amended 2026-12-04, see the last Clarification.) The white heading MUST reach at least 3:1 contrast against the brightest point of the
  photo under it, shadow included, at every width from 320 px to 1920 px and in both languages
  (the level for large text). By owner decision (Q1, 2026-12-03) the phone heading at 20 px and
  weight 600 is treated as large text, so 3:1 applies to it too; the design document records this
  as an accepted reading of the rule (weight 700 is the strict reading).
  **Owner exception (2026-12-04)**: measured on the real page, 320 px (both languages), 375 px
  (Hebrew) and 640 px (English) are under 3:1 (lowest 1.91:1); the owner accepted the look as it
  is. 3:1 is required and tested from 900 px; the narrower widths are measured and recorded.
- **FR-009**: The hero MUST keep today's other behaviour: its height, the photo and its crops, the
  photo's alt text, the photo loading first and fast, the header sitting over it, and no sideways
  scroll at any width.
- **FR-010**: The design document (`docs/design/storefront.md`: the hero component section, the
  scrim rules, the screen and verification sections that describe the hero) MUST be updated to the
  new design in the same branch, including the readability rule the hero now follows.
- **FR-011**: The existing automated checks of the hero MUST be updated to the new design: the
  heading text in both languages and that it is the only main heading; the button and where it
  leads; the position (top left on computers in both languages, centred at the bottom on phones);
  no dark bottom band; the shadow behind the text; no sideways scroll at 320 and 1280 px. Checks
  that assumed the heading is the shop's name (home page tests, search-visibility tests) MUST be
  changed so they no longer expect it.
- **FR-012**: The search-visibility notes from feature 012 that say the home page heading is the
  shop's name MUST be corrected in this feature's records and in the design document: the heading
  is now the search line; the shop's name stays in the page title, the header, the footer and the
  search-engine data. Feature 012's own spec folder is not edited.
- **FR-013**: The owner's guide (Hebrew) MUST mention, where it describes the home page, that the
  hero line is fixed text (not set in Settings) and that changing it is a small code change.

### Key Entities

No data changes. The heading and button texts are fixed translations, not settings.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On the home page, in both languages, the first screen on a 375 px phone and on a
  1280 px computer shows the new line and the button without scrolling.
- **SC-002**: The home page has exactly one main heading, and it contains the words "בובות",
  "סרוגות" and "בעבודת יד" in Hebrew, and "crocheted", "dolls" and "Handmade" in English.
- **SC-003**: From the home page, a visitor reaches the "All pieces" page in one tap, in both
  languages.
- **SC-004**: The heading's contrast against the brightest photo point under it is measured at
  320, 375, 640, 900, 1280, 1440 and 1920 px, in both languages, and is at least 3:1 from 900 px
  up. Accepted owner exception (2026-12-04): at 320 px (both languages), 375 px in Hebrew and
  640 px in English the measured value is under 3:1 (lowest 1.91:1, Hebrew 320 px); the owner looked at the
  page and accepted it as it is, with no change. Those values are measured and recorded, not
  asserted.
- **SC-005**: No part of the hero photo below the top strip is darkened except the area right
  around the text (the dark bottom band is gone).
- **SC-006**: The phone still downloads only the phone variant of the hero photo, under 200 KB (as
  today), and the page never scrolls sideways at 320 px.

## Assumptions

- The hero photo stays the one in the repository today; the contrast values above were measured on
  it. Replacing the photo requires measuring again (the design document will say so).
- "Computer layout" starts at 640 px, where the hero already switches to its wide photo crop; the
  mockup showed 1440 px (computer) and 375 px (phone), and the values are kept at the widths in
  between, with wrapping allowed.
- The heading and button texts are fixed in the translation files, like the banners' texts today;
  the owner does not edit them in the admin area.
- The page title and description set by feature 012 stay as they are. In Hebrew the page title
  starts with a close but different phrase ("בובות סרוגות ויצירות צמר בעבודת יד"); in English the
  title phrase is the same as the new line ("Handmade crocheted dolls and more"), and the English
  about heading starts with it too. Both are the owner's wording and are accepted as they are.
- The "All pieces" page is the existing shop page of each language.
- This feature builds on feature 012's work; 012 is merged first.

## Clarifications

### Session 2026-12-03

- Q: The phone heading is 20 px at weight 600; the readability rule counts text as large (3:1) at
  24 px, or at about 19 px when bold, and "bold" strictly means weight 700 (measured 4.13:1 on the
  phone, under the 4.5:1 for normal text). Bold on phones, a darker phone shadow, or keep the
  mockup? → A: Keep the mockup exactly: 20 px, weight 600, 50% shadow, treated as large text.
- Q: On screens wider than the 1440 px mockup, keep the line 40 px from the photo's left edge, or
  line it up with the header's centred content column? → A: Always about 40 px from the photo's
  left edge.
- Q: (plan review) On wider phones (about 420–639 px) should the soft shadow hug the line and the
  button, or stretch across the photo's width? → A: Hug the text, on every phone width.
- Q: (plan review) In English the hero line, the page title and the about heading all begin with
  "Handmade crocheted dolls and more". OK? → A: Fine as it is.
- Q: (plan review) The button's keyboard focus ring: white like the banner buttons, or dark on this
  button because the photo is now lighter? → A: A dark (`ink`) ring on the hero button; the
  banners stay white. **Changed by the owner during implementation (2026-12-03)**: the keyboard
  focus ring is white for the buttons of all photo sections, the hero included; if the white ring
  does not meet the 3:1 rule over the photo, record it as an accepted exception.

### Session 2026-12-04

- Q: (implementation) Measured on the real page, the white heading reaches under 3:1 at 320 px
  (he 1.91, en 2.56), 375 px (he 1.93) and 640 px (en 2.65); every other width and language is
  3.17 or better, and from 900 px 3.95 or better. Change the shadow, or keep it? → A: It looks good
  as it is; no fix. Recorded as an accepted owner exception: the 3:1 assertion applies from
  900 px; the narrower widths are measured and recorded only.
