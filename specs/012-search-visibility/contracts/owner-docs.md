# Contract: the owner's documents (012)

Research R12. Documents, not site behaviour (FR-018, FR-019, FR-023). No code reads them.

## `docs/launch-checklist.md`: new section "20. Being found on Google (feature 012)"

Placed after "19. Announce" and before "Running cost". Written in the file's own style (numbered
steps, each with **Where**, **Do**, **Check**), in English like the rest of the file, using the
`<shop domain>` placeholder. Steps, in this order (FR-018, US3 scenario 1):

1. **Release first.** The 012 release is live (`https://<shop domain>/he` shows the new title).
2. **Confirm the site in Google Search Console.** Where: `search.google.com/search-console`, signed
   in with the owner's Google account, then Cloudflare → DNS. Do: add a property of the kind
   **Domain** (not "URL prefix") for `<shop domain>`; copy the TXT record Google shows; add it at
   Cloudflare DNS (type TXT, name `@`); press Verify. Check: Search Console shows the property as
   verified. Note: the site itself needs no tag or file; the TXT record must stay in place.
3. **Submit the sitemap.** Do: Sitemaps → enter `sitemap.xml` → Submit. Check: status "Success"
   (it can show "Couldn't fetch" for a day first).
4. **Ask Google to index the two home pages.** Do: URL Inspection →
   `https://<shop domain>/he` → "Request indexing"; repeat for `https://<shop domain>/en`.
   Check: "Indexing requested".
5. **Create a Google Business Profile.** Where: `business.google.com`. Do: business name as on the
   site; category (for example a handmade gift or craft shop); choose "I deliver to customers"
   and, if the owner does not want her home address on the map, do not show the address and set a
   service area instead; phone and website `https://<shop domain>`; finish Google's verification.
   Check: the profile is "Verified". Note that Google decides the verification method.
6. **Link to the shop from the social pages.** Do: put `https://<shop domain>` in the Instagram,
   Facebook and TikTok profiles the owner has; then save those pages' addresses in the admin
   area → Settings → social links (owner guide chapter 12). Check: the footer shows the icons.
7. **Check the data with Google's tool.** Do: `search.google.com/test/rich-results` with
   `https://<shop domain>/he`, then with one product page. Check: no errors (warnings on the
   product are expected; see `specs/012-search-visibility/quickstart.md`).
8. **Look again after 4 and after 8 weeks** (SC-007): search the shop's name (the top line should
   show the shop's name and icon) and "אביבה שמואל". If not, open Search Console → Pages and
   Performance and review with the developer.

The section says once, plainly, that Google decides what it shows and when, and that no position is
promised.

## `docs/owner-guide-he.md`: new chapter "17. להופיע בגוגל"

Placed after "16. הלוגו" and before the stopwatch drills. Plain Hebrew, addressed to the owner in
the feminine singular like the other chapters, short numbered steps, no jargon (any English term
that appears on Google's screens is given as it appears, with a Hebrew explanation). It covers
(FR-019, US3 scenarios 2 and 3):

1. **מה האתר עושה לבד**: titles and descriptions with the search words, the shop's name and icon
   for Google, the paragraph at the bottom of the home page. Nothing to do in the admin area.
2. **איך לכתוב שם ליצירה**: use the words a person would type. Examples: "בובת ג'ירף סרוגה" instead
   of "ג'ירף"; "ארנב סרוג לחיבוק" instead of "ארנב חיבוק"; "רעשן סרוג לתינוק". One clear name, no
   list of words.
3. **איך לכתוב תיאור ליצירה**: two or three sentences: what it is, size, what it is made of, for
   whom; the words "סרוג/ה", "עבודת יד", "בובה" where they are true. Also fill the English fields.
4. **שמות של קטגוריות**: real words people search for, within the 12-character limit of chapter
   14. Examples that fit: "חיות סרוגות" (11 characters), "בובות סרוגות" (12), "רעשנים". An example
   that does not fit: "בובות סרוגות לתינוקות".
5. **תיאור לתמונות**: the photo description field helps people who cannot see the photo and also
   Google Images.
6. **Google Search Console, צעד אחר צעד**: the checklist's steps 2–4 in Hebrew (with a note that
   the DNS record is added by whoever manages Cloudflare for the shop), then **where she sees
   which searches show the shop**: "ביצועים" (Performance) → "שאילתות" (Queries): the words people
   typed, how many times the shop appeared and how many clicked.
7. **פרופיל העסק בגוגל** and **קישורים מהרשתות החברתיות**: the checklist's steps 5 and 6 in Hebrew,
   and why links matter (each link from another place tells Google the shop is real).
8. **כמה זמן זה לוקח ומה לא מובטח**: changes show in Google after days to weeks; the shop's name
   and the search for "אביבה שמואל" are realistic within weeks; general searches such as "בובות
   סרוגות" or "בובות צמר" are contested by big shops and can take months; no position is promised.
9. **לשנות את הנוסח הקבוע**: the title phrase, the descriptions and the home paragraph are part of
   the site; to change them she asks the developer (a small update).

## `docs/roadmap.md`

The 012 row and section already exist in this branch. At the end of the feature the row's status
becomes "Done (awaiting owner test)" (FR-023; project `CLAUDE.md`).

## Checks

- By hand at the Phase D gate: the checklist section lists the five FR-018 steps in order; the
  guide chapter covers every FR-019 item; SC-006 is judged by a person who has not used Search
  Console following the guide (owner test).
- No automated test (documents).
