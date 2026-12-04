import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, resetDb, sql, test } from './fixtures';

// 008 US8 and US9 (tasks.md T030, T032; contracts/metadata.md): link previews and icons. Desktop
// project only: the tags do not depend on the viewport. 012 US1 (contracts/metadata.md "Tests"):
// the home title, the About title and one description per page kind, read from the message files.

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium-desktop', 'Run once, in desktop Chromium');
});
test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await resetDb();
});

const LOCALES = ['he', 'en'] as const;
type Locale = (typeof LOCALES)[number];

/** A text from the message file of a language (the expected values are never copied into tests). */
function message(locale: Locale, path: string): string {
  const file = join(process.cwd(), 'src/i18n/messages', `${locale}.json`);
  let node: unknown = JSON.parse(readFileSync(file, 'utf8'));
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null || !(part in node)) {
      throw new Error(`Missing message ${locale}:${path}`);
    }
    node = (node as Record<string, unknown>)[part];
  }
  if (typeof node !== 'string') throw new Error(`Message ${locale}:${path} is not a text`);
  return node;
}

/** The shop name in a page language, from the settings row (English falls back to Hebrew). */
async function shopName(locale: Locale): Promise<string> {
  const [row] = await sql<{ he: string; en: string | null }[]>`
    SELECT shop_name_he AS he, shop_name_en AS en FROM shop_settings WHERE id = 1`;
  if (!row) throw new Error('No settings row');
  return locale === 'en' && row.en !== null && row.en !== '' ? row.en : row.he;
}

async function meta(page: Page, selector: string): Promise<string | null> {
  const locator = page.locator(selector).first();
  await expect(locator, selector).toHaveAttribute('content', /.+/, { timeout: 5000 });
  return locator.getAttribute('content');
}

async function expectMeta(page: Page, selector: string, value: string | RegExp): Promise<void> {
  await expect(page.locator(selector).first(), selector).toHaveAttribute('content', value, {
    timeout: 5000,
  });
}

async function expectOk(page: Page, url: string, type?: RegExp): Promise<void> {
  const response = await page.request.get(url);
  expect(response.status(), url).toBe(200);
  if (type !== undefined) expect(response.headers()['content-type'], url).toMatch(type);
}

for (const path of ['/he', '/en/contact']) {
  test(`${path}: link preview tags with the brand image`, async ({ page, baseURL }) => {
    await page.goto(path);
    const locale = path.startsWith('/he') ? 'he_IL' : 'en_US';
    expect(await meta(page, 'meta[property="og:title"]')).toBeTruthy();
    expect(await meta(page, 'meta[property="og:description"]')).toBeTruthy();
    expect(await meta(page, 'meta[name="description"]')).toBeTruthy();
    expect(await meta(page, 'meta[property="og:locale"]')).toBe(locale);
    expect(await meta(page, 'meta[property="og:url"]')).toBe(`${baseURL ?? ''}${path}`);
    expect(await meta(page, 'meta[name="twitter:card"]')).toBe('summary_large_image');
    const image = await meta(page, 'meta[property="og:image"]');
    expect(image).toMatch(/^https?:\/\/.+\/brand\/og\.[0-9a-f]+\.jpg$/);
    await expectOk(page, image ?? '', /image\/jpeg/);
    const imageResponse = await page.request.get(image ?? '');
    const cacheControl = imageResponse.headers()['cache-control'] ?? '';
    expect(cacheControl).toContain('max-age=31536000');
    expect(cacheControl).toContain('immutable');
    await expectMeta(page, 'meta[name="twitter:image"]', image ?? '');
    await expectMeta(page, 'meta[property="og:site_name"]', /.+/);
    await expectMeta(page, 'meta[property="og:type"]', 'website');
  });
}

for (const locale of LOCALES) {
  test(`/${locale}: the title is "search phrase · shop name" and og:title is the same text`, async ({
    page,
  }) => {
    await page.goto(`/${locale}`);
    const siteName = await shopName(locale);
    const expected = `${message(locale, 'shop.meta.homeTitle')} · ${siteName}`;
    expect(await page.title()).toBe(expected);
    expect(await meta(page, 'meta[property="og:title"]')).toBe(expected);
    expect(await meta(page, 'meta[name="twitter:title"]')).toBe(expected);
    expect(await meta(page, 'meta[property="og:site_name"]')).toBe(siteName);
    expect(expected.length).toBeGreaterThanOrEqual(30);
    expect(expected.length).toBeLessThanOrEqual(60);
  });
}

test('/en/contact: og:title is the page title without the shop-name suffix', async ({ page }) => {
  await page.goto('/en/contact');
  const siteName = await meta(page, 'meta[property="og:site_name"]');
  const ogTitle = await meta(page, 'meta[property="og:title"]');
  expect(ogTitle).toBeTruthy();
  expect(ogTitle).not.toContain(' · ');
  expect(ogTitle).not.toBe(siteName);
  expect(await page.title()).toBe(`${ogTitle ?? ''} · ${siteName ?? ''}`);
});

for (const path of ['/he', '/en/contact']) {
  test(`${path}: crawlers get the og tags inside <head> of the raw HTML`, async ({ page }) => {
    const response = await page.request.get(path, { headers: { 'user-agent': 'WhatsApp/2.23' } });
    expect(response.status()).toBe(200);
    const html = await response.text();
    const headEnd = html.indexOf('</head>');
    expect(headEnd).toBeGreaterThan(0);
    const head = html.slice(0, headEnd);
    for (const tag of ['og:title', 'og:image', 'og:description', 'og:url']) {
      expect(head, tag).toContain(`property="${tag}"`);
    }
  });
}

/** Checks the description and the two preview descriptions of the page open in `page`. */
async function expectDescription(page: Page, expected: string): Promise<void> {
  expect(await meta(page, 'meta[name="description"]')).toBe(expected);
  expect(await meta(page, 'meta[property="og:description"]')).toBe(expected);
  expect(await meta(page, 'meta[name="twitter:description"]')).toBe(expected);
}

for (const locale of LOCALES) {
  test(`/${locale}: each page kind has its own description, and the previews repeat it`, async ({
    page,
  }) => {
    const [category] = await sql<{ slug: string; he: string; en: string | null }[]>`
      SELECT slug, name_he AS he, name_en AS en FROM category ORDER BY sort_order LIMIT 1`;
    if (!category) throw new Error('No category');
    const categoryName =
      locale === 'en' && category.en !== null && category.en !== '' ? category.en : category.he;

    const cases: [string, string][] = [
      [`/${locale}`, message(locale, 'shop.meta.description.home')],
      [`/${locale}/shop`, message(locale, 'shop.meta.description.allPieces')],
      [
        `/${locale}/category/${category.slug}`,
        message(locale, 'shop.meta.description.category').replace('{category}', categoryName),
      ],
      [`/${locale}/pages/about`, message(locale, 'shop.meta.description.about')],
      [`/${locale}/pages/privacy`, message(locale, 'shop.meta.description.privacy')],
      [`/${locale}/contact`, message(locale, 'shop.meta.description.contact')],
    ];
    const seen: string[] = [];
    for (const [path, expected] of cases) {
      await page.goto(path);
      await expectDescription(page, expected);
      seen.push((await meta(page, 'meta[name="description"]')) ?? '');
    }
    expect(new Set(seen).size, `${locale}: all descriptions differ`).toBe(cases.length);
    expect(seen).not.toContain(message(locale, 'common.meta.description'));
  });
}

test('the other content pages have their own descriptions too', async ({ page }) => {
  const keys: [string, string][] = [
    ['terms', 'terms'],
    ['cookies', 'cookies'],
    ['shipping-returns', 'shippingReturns'],
    ['accessibility', 'accessibility'],
  ];
  for (const locale of LOCALES) {
    for (const [slug, key] of keys) {
      await page.goto(`/${locale}/pages/${slug}`);
      await expectDescription(page, message(locale, `shop.meta.description.${key}`));
    }
  }
});

test('the About title names the owner when the seller name is saved, and not with the placeholder', async ({
  page,
}) => {
  const [original] = await sql<{ he: string; en: string | null }[]>`
    SELECT business_name_he AS he, business_name_en AS en FROM shop_settings WHERE id = 1`;
  if (!original) throw new Error('No settings row');
  try {
    // The seed placeholder: no seller name in the title.
    for (const locale of LOCALES) {
      await page.goto(`/${locale}/pages/about`);
      const h1 = (await page.locator('h1').innerText()).trim();
      const siteName = await shopName(locale);
      expect(await page.title(), `${locale} placeholder`).toBe(`${h1} · ${siteName}`);
      expect(await meta(page, 'meta[property="og:title"]')).toBe(h1);
    }

    await sql`UPDATE shop_settings SET business_name_he = 'אביבה שמואל', business_name_en = 'Aviva Shmuel' WHERE id = 1`;
    for (const [locale, seller] of [
      ['he', 'אביבה שמואל'],
      ['en', 'Aviva Shmuel'],
    ] as const) {
      await page.goto(`/${locale}/pages/about`);
      const h1 = (await page.locator('h1').innerText()).trim();
      const siteName = await shopName(locale);
      expect(await page.title(), `${locale} seller`).toBe(`${h1} · ${seller} · ${siteName}`);
      expect(await meta(page, 'meta[property="og:title"]')).toBe(`${h1} · ${seller}`);
      expect(await meta(page, 'meta[name="twitter:title"]')).toBe(`${h1} · ${seller}`);
      // The heading and the trail keep the page title alone (FR-002).
      expect(h1).not.toContain(seller);
      await expect(page.locator('main nav[aria-label] [aria-current="page"]')).toHaveText(h1);
    }

    // Other pages never carry the seller name in the title.
    await page.goto('/he/pages/privacy');
    expect(await page.title()).not.toContain('אביבה שמואל');
  } finally {
    await sql`UPDATE shop_settings SET business_name_he = ${original.he}, business_name_en = ${original.en} WHERE id = 1`;
  }
});

test('a product page keeps its product image', async ({ page }) => {
  await page.goto('/he/product/sample-clay-mug');
  const [row] = await sql<{ storage_key: string }[]>`
    SELECT i.storage_key FROM product_image i JOIN product p ON p.id = i.product_id
    WHERE p.slug = 'sample-clay-mug' AND i.deleted_at IS NULL ORDER BY i.position LIMIT 1`;
  const image = await meta(page, 'meta[property="og:image"]');
  expect(row).toBeDefined();
  expect(image).toContain(row?.storage_key);
  expect(image).not.toContain('/brand/');
  expect(await meta(page, 'meta[property="og:locale"]')).toBe('he_IL');
  expect(await meta(page, 'meta[property="og:site_name"]')).toBeTruthy();
  // The product description is unchanged (FR-005): the price, then the text. The price is the one
  // of the product's own data (`offers.price`).
  const product = (await jsonLdObjects(page)).find((o) => o['@type'] === 'Product');
  const price = (product?.offers as { price: string } | undefined)?.price ?? '';
  expect(price).toMatch(/^\d+\.\d{2}$/);
  const description = (await meta(page, 'meta[name="description"]')) ?? '';
  expect(description.split('·')[0]).toContain(price);
});

test('a page without its own metadata (not found) does not claim an address', async ({ page }) => {
  await page.goto('/he/no-such-page');
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
});

for (const path of ['/he', '/admin/sign-in']) {
  test(`${path}: icon, apple touch icon and manifest links resolve`, async ({ page }) => {
    await page.goto(path);
    const hrefs = await page
      .locator('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')
      .evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
    expect(hrefs.some((h) => h.endsWith('/favicon.ico'))).toBe(true);
    expect(hrefs.some((h) => /\/brand\/icon-32\.[0-9a-f]+\.png$/.test(h))).toBe(true);
    expect(hrefs.some((h) => /\/brand\/icon-192\.[0-9a-f]+\.png$/.test(h))).toBe(true);
    expect(hrefs.some((h) => /\/brand\/apple-touch-icon\.[0-9a-f]+\.png$/.test(h))).toBe(true);
    expect(hrefs.some((h) => h.endsWith('/site.webmanifest'))).toBe(true);
    for (const href of hrefs) await expectOk(page, href);
    // 012 FR-015: the 192 px icon is declared with its size and answers as a PNG.
    const icon192 = page.locator('link[rel="icon"][sizes="192x192"]');
    await expect(icon192).toHaveCount(1);
    await expectOk(page, (await icon192.getAttribute('href')) ?? '', /image\/png/);
    if (path === '/he') {
      expect(await meta(page, 'meta[name="theme-color"]')).toBe('#ffffff');
    }
  });
}

test('/favicon.ico and the web manifest with its icons', async ({ page, baseURL }) => {
  await expectOk(page, '/favicon.ico');
  const response = await page.request.get('/site.webmanifest');
  expect(response.status()).toBe(200);
  const manifest = (await response.json()) as { icons: { src: string }[] };
  expect(manifest.icons.length).toBeGreaterThan(0);
  for (const icon of manifest.icons) {
    await expectOk(page, new URL(icon.src, baseURL).toString(), /image\/png/);
  }
});

// ------------------------------------------------------------ 012 US2: data for search engines

const LD = 'script[type="application/ld+json"]';

/** Every JSON-LD script of the page, parsed (a script that does not parse fails the test). */
async function jsonLdObjects(page: Page): Promise<Record<string, unknown>[]> {
  const texts = await page.locator(LD).allTextContents();
  return texts.map((text) => JSON.parse(text) as Record<string, unknown>);
}

interface TrailItem {
  name: string;
  item: string;
}

/** The `BreadcrumbList` of the page, as name/item pairs. */
async function jsonLdTrail(page: Page): Promise<TrailItem[]> {
  const list = (await jsonLdObjects(page)).find((o) => o['@type'] === 'BreadcrumbList');
  if (!list) throw new Error('No BreadcrumbList');
  const items = list.itemListElement as { position: number; name: string; item: string }[];
  for (const [index, entry] of items.entries()) {
    expect(entry.position).toBe(index + 1);
  }
  return items.map(({ name, item }) => ({ name, item }));
}

/** The visible trail: the breadcrumb list that holds the current page. */
function visibleTrail(page: Page) {
  return page.locator('main nav ol:has(span[aria-current="page"]) > li');
}

/** The JSON-LD trail equals the visible one, all addresses are absolute, the last is canonical. */
async function expectTrailMatchesPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
  const trail = await jsonLdTrail(page);
  const visible = (await visibleTrail(page).allInnerTexts()).map((text) => text.trim());
  expect(
    trail.map((entry) => entry.name),
    path,
  ).toEqual(visible);
  for (const entry of trail) expect(entry.item, path).toMatch(/^https?:\/\//);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(trail[trail.length - 1]?.item, path).toBe(canonical);
  // The first step is the home page of the language.
  expect(new URL(trail[0]?.item ?? '').pathname, path).toBe(`/${path.split('/')[1] ?? ''}`);
}

const SETTINGS_COLUMNS = [
  'business_name_he',
  'business_name_en',
  'business_reg_number',
  'business_email',
  'business_phone',
  'business_address_he',
  'business_address_en',
  'social_instagram_url',
  'social_facebook_url',
  'social_tiktok_url',
] as const;

test.describe('home data for search engines', () => {
  test.beforeAll(async () => {
    await resetDb();
  });

  test('with the seed placeholders there is no founder, address, email, phone or links', async ({
    page,
  }) => {
    for (const locale of LOCALES) {
      await page.goto(`/${locale}`);
      await expect(page.locator(LD)).toHaveCount(1);
      const [data] = await jsonLdObjects(page);
      const graph = (data?.['@graph'] ?? []) as Record<string, unknown>[];
      const store = graph.find((node) => node['@type'] === 'OnlineStore');
      expect(store, locale).toBeDefined();
      for (const key of ['founder', 'address', 'email', 'telephone', 'sameAs']) {
        expect(store, `${locale} ${key}`).not.toHaveProperty(key);
      }
      expect(store?.name).toBe(await shopName(locale));
    }
  });

  test('with real details saved, both languages carry the site name and the business', async ({
    page,
    baseURL,
  }) => {
    const origin = baseURL ?? '';
    const [original] = await sql`SELECT ${sql(SETTINGS_COLUMNS)} FROM shop_settings WHERE id = 1`;
    if (!original) throw new Error('No settings row');
    try {
      await sql`UPDATE shop_settings SET
        business_name_he = 'אביבה שמואל', business_name_en = 'Aviva Shmuel',
        business_reg_number = '123456782',
        business_email = 'aviva@shop.test', business_phone = '+972501234567',
        business_address_he = 'בן צבי 120/18, נתניה', business_address_en = 'Ben Zvi 120/18, Netanya',
        social_instagram_url = 'https://www.instagram.com/aviva.crafts',
        social_facebook_url = NULL, social_tiktok_url = NULL
        WHERE id = 1`;
      for (const locale of LOCALES) {
        const response = await page.request.get(`/${locale}`);
        expect(await response.text(), `${locale} business number`).not.toContain('123456782');

        await page.goto(`/${locale}`);
        await expect(page.locator(LD)).toHaveCount(1);
        const [data] = await jsonLdObjects(page);
        const graph = (data?.['@graph'] ?? []) as Record<string, unknown>[];
        const site = graph.find((node) => node['@type'] === 'WebSite');
        const store = graph.find((node) => node['@type'] === 'OnlineStore');
        const name = await shopName(locale);
        const other = await shopName(locale === 'he' ? 'en' : 'he');

        expect(site?.name).toBe(name);
        expect(site?.alternateName).toBe(other);
        expect(site?.url).toBe(`${origin}/`);
        expect(site?.inLanguage).toBe(locale);
        expect(store?.name).toBe(name);
        expect(store?.founder).toEqual({
          '@type': 'Person',
          name: locale === 'he' ? 'אביבה שמואל' : 'Aviva Shmuel',
        });
        expect(store?.address).toEqual({
          '@type': 'PostalAddress',
          streetAddress: locale === 'he' ? 'בן צבי 120/18, נתניה' : 'Ben Zvi 120/18, Netanya',
          addressCountry: 'IL',
        });
        expect(store?.email).toBe('aviva@shop.test');
        expect(store?.telephone).toBe('+972501234567');
        expect(store?.sameAs).toEqual(['https://www.instagram.com/aviva.crafts']);
        expect(JSON.stringify(data)).not.toMatch(/taxID|vatID|legalName|123456782/);
        await expectOk(page, String(store?.logo), /image\/png/);
      }
    } finally {
      await sql`UPDATE shop_settings SET ${sql(original)} WHERE id = 1`;
    }
  });
});

for (const locale of LOCALES) {
  test(`/${locale}: the trail in the data equals the visible trail on each page kind`, async ({
    page,
  }) => {
    const [category] = await sql<{ slug: string }[]>`
      SELECT slug FROM category ORDER BY sort_order LIMIT 1`;
    if (!category) throw new Error('No category');
    for (const path of [
      `/${locale}/shop`,
      `/${locale}/category/${category.slug}`,
      `/${locale}/pages/about`,
      `/${locale}/pages/shipping-returns`,
      `/${locale}/contact`,
      `/${locale}/product/sample-clay-mug`,
    ]) {
      await expectTrailMatchesPage(page, path);
    }
  });

  test(`/${locale}/shop shows the trail "Home > All pieces" with a link home`, async ({ page }) => {
    await page.goto(`/${locale}/shop`);
    const items = visibleTrail(page);
    await expect(items).toHaveText([
      message(locale, 'common.home'),
      message(locale, 'shop.allPieces.title'),
    ]);
    await expect(items.first().locator('a')).toHaveAttribute('href', `/${locale}`);
    await expect(page.locator('main nav').first()).toHaveAttribute(
      'aria-label',
      message(locale, 'common.breadcrumbs'),
    );
  });
}

test('a product page keeps its Product data and gains a trail', async ({ page }) => {
  await page.goto('/he/product/sample-clay-mug');
  await expect(page.locator(LD)).toHaveCount(2);
  const objects = await jsonLdObjects(page);
  const product = objects.find((o) => o['@type'] === 'Product');
  expect(product).toBeDefined();
  for (const key of ['name', 'description', 'image', 'offers']) {
    expect(product, key).toHaveProperty(key);
  }
  expect(objects.some((o) => o['@type'] === 'BreadcrumbList')).toBe(true);
});

test('pages that are not listed carry no data for search engines', async ({ page }) => {
  for (const path of ['/he/search', '/he/checkout', '/he/no-such-page', '/admin/sign-in']) {
    // The raw HTML: the checkout sends an empty cart on to "All pieces" in the browser.
    const response = await page.request.get(path);
    expect(await response.text(), path).not.toContain('application/ld+json');
  }
});

test('a category name with a closing script tag stays inside the data', async ({ page }) => {
  const nasty = 'x</script>y';
  const [category] = await sql<{ id: number; slug: string; he: string }[]>`
    SELECT id, slug, name_he AS he FROM category ORDER BY sort_order LIMIT 1`;
  if (!category) throw new Error('No category');
  try {
    await sql`UPDATE category SET name_he = ${nasty} WHERE id = ${category.id}`;
    const response = await page.request.get(`/he/category/${category.slug}`);
    expect(await response.text()).not.toContain(nasty);
    await page.goto(`/he/category/${category.slug}`);
    const trail = await jsonLdTrail(page);
    expect(trail[trail.length - 1]?.name).toBe(nasty);
    await expect(page.locator('h1')).toHaveText(nasty);
  } finally {
    await sql`UPDATE category SET name_he = ${category.he} WHERE id = ${category.id}`;
  }
});
