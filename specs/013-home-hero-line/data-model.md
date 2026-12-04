# Data model: New home page hero (013)

No data changes: no new table, column, setting or migration.

- The hero's heading and button texts are fixed translations (`shop.home.hero.title`,
  `shop.home.hero.button` in `src/i18n/messages/he.json` and `en.json`), not owner settings.
- The shop name (`shop_settings.shop_name_he` / `shop_name_en`) is no longer read by the hero. It
  is still read by the header, the footer, the page titles and the structured data, unchanged.
