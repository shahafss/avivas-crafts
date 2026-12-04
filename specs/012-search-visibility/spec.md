# Feature Specification: Search visibility (being found on Google)

**Feature Branch**: `012-search-visibility`

**Created**: 2026-11-24

**Status**: Approved by the owner (2026-11-26); no open questions (see "Owner answers")

**Input**: Owner conversation of 2026-11-23/24: "When I search the shop's name I get the site first,
which is great. I also want it to appear high when searching for אביבה שמואל, בובות צמר, סרוגות
עבודת יד and the like. And why does the Google result show a generic globe icon and not our logo?"

## Background: what was checked (2026-11-23, on the live site)

- Searching the shop's name ("היצירות של אביבה", "avivas crafts") already shows the site first.
- A search engine can only show a page for words that are on it, mainly in the page's title, its
  headings and its visible text. On the live site those words are mostly missing:
  - Page titles carry only the brand. The home page's title is just "היצירות של אביבה"; the About
    page's title is "עלינו · היצירות של אביבה".
  - The home page, "All pieces", category pages, About and Contact all share one description
    sentence ("יצירות סרוגות בעבודת יד, בסבלנות ובאהבה. משלוחים לכל הארץ.").
  - The owner's name "אביבה שמואל" is in the About page's text and in the footer, but in no title
    or description.
  - The word "צמר" is in no visible text on the pages checked (only in one photo description).
  - The home page has about 160 words, mostly buttons and headings.
- In the Google result, the top line shows "avivascrafts.com" instead of the shop's name, and the
  icon is a generic globe. The site's icon files are valid and reachable, so the globe is most
  likely Google not having processed the icon yet (the site has been live for about two weeks).
  The shop's name on the top line comes from machine-readable information that the home page does
  not carry today.

## What this feature can and cannot promise

The feature makes the pages clear and eligible: the right words in the right places, and the
machine-readable information search engines ask for. It cannot promise a position in the results.
A search for the owner's name is a realistic goal within weeks. Generic searches ("בובות צמר",
"סרוגות עבודת יד") are contested by large shops and marketplaces; a new, small site can climb over
months, and a top position is not guaranteed. Part of the result depends on steps only the owner
can take (User Story 3).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pages say what they are about, in the words people search for (Priority: P1)

A person searches Google for what Aviva makes or for her name. The shop's pages have titles and
descriptions that use those words, so Google can match the pages to the search and the person sees
a result that tells them what they will find.

**Why this priority**: titles and descriptions are the strongest signals the site itself controls,
and today they carry only the brand name and one shared sentence.

**Independent Test**: open each kind of public page in both languages and read its title and
description (the browser tab and the page's information for search engines): each says what that
page is about, the home page's title carries the descriptive phrase, the About page's title
carries the owner's full name, and the home page shows the new paragraph.

**Acceptance Scenarios**:

1. **Given** the Hebrew home page, **When** its title is read, **Then** it is a short descriptive
   phrase followed by the shop's name (default "בובות סרוגות ויצירות צמר בעבודת יד · היצירות של אביבה").
2. **Given** the English home page, **When** its title is read, **Then** it is the English phrase
   followed by the English shop name (default "Handmade crocheted dolls and more · Aviva's Crafts").
3. **Given** the About page in Hebrew, **When** its title is read, **Then** it contains
   "אביבה שמואל"; in English it contains "Aviva Shmuel". The heading the visitor sees on the page is
   unchanged.
4. **Given** the home page, "All pieces", a category page, the About page and the Contact page in
   one language, **When** their descriptions are compared, **Then** no two of them are the same.
5. **Given** a category page, **When** its description is read, **Then** it names that category.
6. **Given** a product page, **When** its title and description are read, **Then** they are as
   today (the piece's name; the price, then the piece's own text).
7. **Given** a page's link is shared in WhatsApp or Facebook, **When** the preview shows, **Then**
   it carries the same new title and description as the page.
8. **Given** the home page in Hebrew, **When** a visitor scrolls to its end, **Then** the last
   section before the footer is a short paragraph with its own heading that says what the shop
   sells and who makes it and includes "בובות סרוגות", "בובות צמר", "עבודת יד", "אביבה שמואל" and
   "נתניה"; the English page shows the English paragraph.

---

### User Story 2 - The Google result looks like the shop's own (Priority: P2)

A person who sees the shop in Google's results sees the shop's name (not the bare web address) on
the top line, the shop's icon next to it, and, for inner pages, a readable trail ("Home › Animals ›
Giraffe") instead of a raw address.

**Why this priority**: it makes the result recognisable and trustworthy, and it answers the owner's
question about the globe icon. It depends on Google's own processing, so it comes after the words
themselves.

**Independent Test**: check the home page, a category page, a product page and a content page with
Google's own checking tool for this information (the Rich Results Test): it reads the business
and its owner, and the trail, with no errors. That tool has no item for a site's name, so the
shop's name is read from the home page with a general structured-data validator, also with no
errors. Check that every page declares the larger icon.

**Acceptance Scenarios**:

1. **Given** the home page in either language, **When** a search engine reads its machine-readable
   information, **Then** it finds the site's name in that language and the other language's name
   as an alternative.
2. **Given** the home page, **When** that information is read, **Then** it describes the business
   and its owner using only details the site already shows publicly (the seller's name, the
   address, the contact details shown in the footer or on the Contact page, the logo, and the
   social links set in Settings).
3. **Given** a product page, a category page or a content page, **When** that information is read,
   **Then** it contains the same trail the visitor sees at the top of the page, in the same order
   and with the same names.
4. **Given** a product page, **When** that information is read, **Then** the product details that
   are there today (name, description, photos, price, availability) are still there.
5. **Given** any public page, **When** its icons are listed, **Then** a 192×192 shop icon is
   declared next to the icons declared today.
6. **Given** no social links are set in Settings, **When** the business information is read,
   **Then** it simply has no social links (no empty entries).

---

### User Story 3 - The owner does the Google-side steps on her own (Priority: P3)

Some steps happen outside the site and only the owner can do them: telling Google the site exists
and watching how it does (Google Search Console), listing the business (Google Business Profile),
linking to the shop from her social pages, and writing product names and descriptions that use the
words people search for. The launch checklist lists these steps in order, and the Hebrew owner
guide explains them in plain words.

**Why this priority**: these steps matter as much as the site changes (links from other places and
the business listing are major signals for a new site), but they are instructions, not site
behaviour.

**Independent Test**: a person who has never used these tools follows the guide and finishes the
Search Console steps (the site is confirmed as hers, the sitemap is submitted, the home pages are
sent for indexing) without asking for help.

**Acceptance Scenarios**:

1. **Given** the launch checklist, **When** the owner reads the new section, **Then** it lists, in
   order: confirming the site in Google Search Console, submitting the sitemap, asking Google to
   index the Hebrew and English home pages, creating a Google Business Profile, and adding the
   shop's link to her social pages.
2. **Given** the Hebrew owner guide, **When** the owner reads the new chapter, **Then** it explains
   in plain Hebrew how to write product names, product descriptions and category names that people
   search for (for example "בובת ג'ירף סרוגה" instead of "ג'ירף"), where in Search Console she sees
   which searches show the shop, and how long changes usually take to show in Google.
3. **Given** the guide, **When** the owner reads what to expect, **Then** it says plainly that a
   position in Google is not guaranteed and that generic searches take months.

---

### Edge Cases

- A piece, category or content page has no English text: the English page's title, description
  and trail use the Hebrew text, as the page itself does today.
- A category name is very long: the description stays within the length limit and is cut at a word
  boundary, never in the middle of a word.
- A contact detail (for example a phone number) is not set or not shown publicly: it is left out of
  the business information.
- Pages that search engines are told not to list (search results, cart, checkout, order pages,
  the admin area, the "not found" page) get none of the new machine-readable information and keep
  their current titles; nothing about them changes.
- The owner later changes the shop's name, address or social links in Settings: the titles and the
  machine-readable information follow without a new release.
- The bare address (`avivascrafts.com/`) sends the visitor on to the Hebrew or English home page.
  Whether Google needs anything more at the bare address to pick up the site's name and icon is
  checked during planning.

## Requirements *(mandatory)*

### Functional Requirements

**Titles and descriptions**

- **FR-001** (order amended 2026-11-26): The home page's title MUST be a short descriptive phrase
  followed by the shop's name, in both languages: the search words first, the shop's name last,
  as on every other page. Default wording of the phrase: Hebrew "בובות סרוגות ויצירות צמר בעבודת יד", English
  "Handmade crocheted dolls and more". The whole title MUST be between 30 and 60 characters.
- **FR-002**: The About page's title MUST contain the owner's full name in the page's language
  ("אביבה שמואל" / "Aviva Shmuel"), together with the page's own title and the shop's name. The
  heading shown on the page itself does not change.
- **FR-003**: The titles of "All pieces", category pages, product pages, the Contact page and the
  other content pages stay as today (the page's name, then the shop's name).
- **FR-004**: Each kind of public page MUST have its own description in both languages: the home
  page, "All pieces", category pages (naming the category), the About page (naming the owner and
  what she makes), the Contact page, and each other content page (privacy, terms, cookies,
  shipping and returns, accessibility). No two different pages among these may share the same
  description. Length (amended 2026-11-26): the descriptions of the home page, "All pieces", the
  About page and the Contact page MUST be between 120 and 160 characters; those of category pages
  and the other content pages MUST be between 50 and 160 characters.
- **FR-005**: Product pages keep their current description (the price, then the piece's own text).
- **FR-006**: The link preview of every public page (the title and description shown when a link is
  shared) MUST carry the same new title and description as the page; the preview picture rules of
  feature 008 do not change.
- **FR-007**: Across the home page's title and description and the About page's title and
  description, the Hebrew wording MUST include "בובות", "סרוגות", "עבודת יד", "צמר" and "אביבה
  שמואל", used naturally in sentences, never as a list of search words.

**Machine-readable information for search engines**

- **FR-008**: The home page in each language MUST state the site's name in that language, with the
  other language's name as an alternative name.
- **FR-009**: The home page MUST describe the business and its owner: the business name, the owner
  as a person by her full name, the address and contact details that the site already shows
  publicly, the logo, the site's address, and the social links set in Settings. A detail that is
  not set or not shown publicly is left out.
- **FR-010**: Nothing that the site does not already show publicly may appear in this information.
  The business number MUST NOT appear (owner decision of 2026-11-20, feature 008).
- **FR-011**: Product pages, category pages, "All pieces", the Contact page and the content pages
  MUST state their trail (the same "Home › … › this page" trail the visitor sees), with the same
  names and order, each step with its full address.
- **FR-012**: Product pages keep the product information they state today (name, description,
  photos, price, availability).
- **FR-013**: Pages that search engines are told not to list (search, cart, checkout, order pages,
  the admin area, "not found") MUST NOT carry any of this new information.
- **FR-014**: All of this information MUST pass Google's Rich Results Test and a general
  structured-data validator with no errors.

**Icon**

- **FR-015**: Every page that declares the shop's icons today MUST also declare the existing
  192×192 shop icon, next to (not instead of) the current ones.

**Visible text and who owns the wording**

- **FR-016** (owner answer, 2026-11-24: "Yes, add a paragraph"): The home page MUST show a short
  paragraph of ordinary visible text, in both languages, that describes what the shop sells and
  who makes it and naturally uses the words "בובות סרוגות", "בובות צמר", "עבודת יד", "אביבה שמואל"
  and "נתניה" (and their English counterparts). It is about 80 to 120 words in one or two short
  paragraphs (length amended 2026-11-26) and says who Aviva is, what she makes, for whom, and
  what makes it special. It is written in the shop's voice as real sentences, never as a list of
  search words, and it follows the design system (the design document is updated in the same
  branch). Its place (owner answer, 2026-11-26: "At the bottom"): the last section of the home
  page, after the second photo banner and directly above the footer, as a small "about the shop"
  block with its own heading. The sections above it keep their order and look.
- **FR-017** (owner answer, 2026-11-26: "Fixed wording"): The home title phrase, the new
  descriptions and the home page paragraph are fixed wording that ships with the site in both
  languages. The admin area gets no new fields for them; changing the wording later is a small
  release. Parts that come from what the owner already manages (the shop's name, category names,
  content page titles, the seller details, the social links) keep following Settings and the
  admin area as today.

**Owner-side steps (documents, not site behaviour)**

- **FR-018**: The launch checklist MUST gain a section, in order: confirm the site in Google
  Search Console (by a record at the domain's provider, so the site itself needs no change),
  submit the sitemap, ask for the Hebrew and English home pages to be indexed, create a Google
  Business Profile, and link to the shop from the owner's social pages.
- **FR-019**: The Hebrew owner guide MUST gain a chapter in plain Hebrew covering: how to write
  product names, descriptions and category names with the words people search for, with examples;
  where Search Console shows which searches lead to the shop; how long changes take to show; and
  that a position in the results is not guaranteed.

**Limits**

- **FR-020**: The feature MUST NOT add any cookie, tracking script, analytics script or request to
  another company's servers from the visitor's browser (constitution principle VII).
- **FR-021**: Every new text a visitor or a search engine reads MUST exist in Hebrew and in English
  (constitution principle I).
- **FR-022**: The sitemap and the rules for search engines' crawlers (features 005 and 010), the
  canonical addresses and the language-version links (feature 005) MUST stay as they are.
- **FR-023**: The roadmap gets a line for this feature, and its status is kept up to date in the
  same branch.

### Key Entities

- **Page title and description**: what a search engine shows for a page; one pair per public page
  and language.
- **Site name information**: the shop's name in both languages, read by search engines from the
  home page.
- **Business and owner information**: the published seller details (name, address, contact
  details, logo, social links) in a form search engines can read. It holds nothing beyond what the
  footer and the Contact page already show.
- **Trail**: the ordered path from the home page to the current page, as the visitor sees it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In each language, the home page, "All pieces", every category page, About, Contact
  and the five other content pages have descriptions that are all different from one another
  (0 duplicates); those of the home page, "All pieces", About and Contact are 120–160 characters
  long, the others 50–160.
- **SC-002**: The home page's title in both languages starts with the descriptive phrase, ends
  with the shop's name and is 30–60 characters long; the About page's title contains the owner's full name; the home page shows
  the paragraph in both languages, readable at phone and computer widths without sideways scroll.
- **SC-003**: Google's Rich Results Test reports 0 errors for the home page, a category page, a
  product page and a content page, in both languages, and reads the business, the trail and the
  product from them. A general structured-data validator reads the site's name from the home page
  in both languages with 0 errors (the Rich Results Test has no item for a site's name).
- **SC-004**: Every public page declares a shop icon of at least 192×192.
- **SC-005**: The pages set no new cookie and make no new request to another company, and the size
  of what a visitor's browser downloads on first load stays within the project's existing limit.
- **SC-006**: A person who has not used Google Search Console before completes the checklist's
  Search Console steps using only the guide.
- **SC-007** (to watch, not a pass/fail test, because it depends on Google): within 4 weeks of the
  release and of the owner's Search Console steps, the Google result for the shop's name shows the
  shop's name on the top line and the shop's icon; within 8 weeks, a search for "אביבה שמואל" shows
  the site on the first page. If not, the Search Console reports are reviewed with the owner.

## Owner answers

No open questions remain.

1. **A visible paragraph on the home page (FR-016)**: yes (2026-11-24).
2. **Where it sits (FR-016)**: at the bottom of the home page, above the footer (2026-11-26).
3. **Fixed wording or editable in Settings (FR-017)**: fixed wording (2026-11-26).
4. **Three amendments (2026-11-26)**, taken from an outside scan of the site that the owner ran
   (praxa.co.il) and approved by the owner: the home title puts the search words first and the
   shop's name last (FR-001); the descriptions of the home page, "All pieces", About and Contact
   are 120–160 characters (FR-004); the home page paragraph is about 80–120 words (FR-016). The
   scan's other items are not part of this feature: Google Analytics and the Meta pixel conflict
   with constitution principle VII, and its email items (SPF, DMARC) are not about search.
5. **Plan gate (2026-11-29)**: the owner approved the plan and the proposed wording without
   changes: the "All pieces" page gets the visible trail "Home › All pieces"; the link to the
   About page under the home page paragraph is kept; the English wording says "yarn dolls"; and
   SC-003 and the Independent Test of User Story 2 were amended, because Google's Rich Results
   Test has no item for a site's name (it is read with a general structured-data validator).
6. **Phase D gate (2026-11-30)**: the owner found that the new texts said Aviva makes only dolls.
   Dolls are her main thing, and she makes other pieces too. The home title, the descriptions of
   the home page, "All pieces", About and Contact, and the home page paragraph were reworded to
   say so (plan.md "Proposed wording"), and the owner approved the new wording. The required
   search words (FR-007, FR-016) are unchanged.
7. **Phase D gate (2026-12-02)**: the owner asked that the texts say "במיוחד בשבילכם" (especially
   for you) instead of "אחרי שאתם מזמינים" (after you order). The 012 texts and the two older shop
   texts that said it (the "All pieces" intro and the product page's delivery note) were changed.
8. **Phase D gate (2026-12-02), outside this feature's search scope, asked by the owner to be done
   in this branch**: the whole site (shop, admin, error page) changes its font from Assistant to
   Rubik, chosen by the owner (first Varela Round from a side-by-side comparison of six fonts, then
   Rubik, the font of another project's mock the owner liked). Rubik is a variable font with every
   weight the site uses, so the weights stay as they are. The font stays self-hosted (no request to
   Google from the browser).

## Assumptions

- The default wording of the home title phrase, the new descriptions and the home page paragraph
  is proposed in the plan and shown to the owner for approval before any code is written; the
  owner may change any of it.
- The English spelling of the owner's name is "Aviva Shmuel".
- The owner's name, the address and the contact details come from the seller details the site
  already publishes; this feature does not ask the owner for new details.
- The domain's settings are in the owner's hands (Cloudflare), so Google Search Console can be
  confirmed with a record there, and the site needs no confirmation tag or file.
- The Google Search Console account and the Google Business Profile are the owner's own, created
  by her; this feature only documents the steps.
- Showing the shop's name and icon in the results, and any ranking, is Google's decision and takes
  days to weeks after the release; the feature is complete when the site-side requirements are met.

## Out of scope

- Paid advertising, a blog or other new content sections.
- Any tracking or analytics script (only the existing cookieless statistics remain).
- Changes to the sitemap, the crawler rules, the canonical addresses or the language-version links.
- Rewriting product names, product descriptions or category names for the owner (the guide explains
  how; the owner writes them in the admin area).
- New owner-editable search fields (for the site's texts, per product or per category).
- A promise of any position in the search results.
