import { describe, expect, it, vi } from 'vitest';

vi.mock('@/server/env', () => ({
  getEnv: () => ({ APP_ORIGIN: 'https://shop.example' }),
}));

import { icon512 } from '@/lib/brand';
import { SEED_PLACEHOLDERS } from '@/lib/seed-placeholders';
import type { Settings } from '@/server/settings/settings';
import { breadcrumbList, sellerName, siteGraph } from '@/server/structured-data';

// specs/012 contracts/structured-data.md "Tests".
const O = 'https://shop.example';

function settings(over: Partial<Settings> = {}): Settings {
  return {
    shopNameHe: 'היצירות של אביבה',
    shopNameEn: "Aviva's Crafts",
    businessNameHe: 'אביבה שמואל',
    businessNameEn: 'Aviva Shmuel',
    businessRegNumber: null,
    businessEmail: 'aviva@example.com',
    businessPhone: '+972501234567',
    businessAddressHe: 'בן צבי 120/18, נתניה',
    businessAddressEn: '120/18 Ben Zvi St, Netanya',
    socialInstagramUrl: null,
    socialFacebookUrl: null,
    socialTiktokUrl: null,
    ...over,
  } as Settings;
}

type Graph = { '@graph': Record<string, unknown>[] };
const parts = (
  g: Record<string, unknown>,
): { site: Record<string, unknown>; store: Record<string, unknown> } => {
  const graph = (g as Graph)['@graph'];
  return { site: graph[0] ?? {}, store: graph[1] ?? {} };
};

function noEmpty(value: unknown, path = ''): void {
  if (value === null || value === '') throw new Error(`empty value at ${path}`);
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      noEmpty(v, `${path}[${String(i)}]`);
    });
  } else if (typeof value === 'object')
    for (const [k, v] of Object.entries(value)) noEmpty(v, `${path}.${k}`);
}

describe('sellerName', () => {
  it('gives the Hebrew name on Hebrew pages', () => {
    expect(sellerName(settings(), 'he')).toBe('אביבה שמואל');
  });
  it('gives the English name when it is filled', () => {
    expect(sellerName(settings(), 'en')).toBe('Aviva Shmuel');
  });
  it('falls back to the Hebrew name when the English one is empty', () => {
    expect(sellerName(settings({ businessNameEn: null }), 'en')).toBe('אביבה שמואל');
    expect(sellerName(settings({ businessNameEn: '' }), 'en')).toBe('אביבה שמואל');
  });
  it('falls back to the Hebrew name when the English one is the placeholder', () => {
    expect(sellerName(settings({ businessNameEn: SEED_PLACEHOLDERS.businessNameEn }), 'en')).toBe(
      'אביבה שמואל',
    );
  });
  it('is null when the Hebrew name is the placeholder', () => {
    expect(
      sellerName(settings({ businessNameHe: SEED_PLACEHOLDERS.businessNameHe }), 'he'),
    ).toBeNull();
    expect(
      sellerName(
        settings({ businessNameHe: SEED_PLACEHOLDERS.businessNameHe, businessNameEn: 'Real Name' }),
        'en',
      ),
    ).toBeNull();
  });
});

describe('siteGraph', () => {
  const logo = `${O}${icon512()}`;

  it('gives the full Hebrew example', () => {
    const s = settings({
      socialInstagramUrl: 'https://instagram.com/aviva',
      socialFacebookUrl: 'https://facebook.com/aviva',
      socialTiktokUrl: 'https://tiktok.com/@aviva',
    });
    expect(siteGraph({ origin: O, locale: 'he', settings: s })).toEqual({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${O}/#website`,
          url: `${O}/`,
          name: 'היצירות של אביבה',
          alternateName: "Aviva's Crafts",
          inLanguage: 'he',
          publisher: { '@id': `${O}/#organization` },
        },
        {
          '@type': 'OnlineStore',
          '@id': `${O}/#organization`,
          name: 'היצירות של אביבה',
          alternateName: "Aviva's Crafts",
          url: `${O}/`,
          logo,
          founder: { '@type': 'Person', name: 'אביבה שמואל' },
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'בן צבי 120/18, נתניה',
            addressCountry: 'IL',
          },
          email: 'aviva@example.com',
          telephone: '+972501234567',
          sameAs: [
            'https://instagram.com/aviva',
            'https://facebook.com/aviva',
            'https://tiktok.com/@aviva',
          ],
        },
      ],
    });
  });

  it('swaps the names and uses the English values on /en', () => {
    const { site, store } = parts(siteGraph({ origin: O, locale: 'en', settings: settings() }));
    expect(site).toMatchObject({
      name: "Aviva's Crafts",
      alternateName: 'היצירות של אביבה',
      inLanguage: 'en',
      url: `${O}/`,
    });
    expect(store).toMatchObject({
      name: "Aviva's Crafts",
      alternateName: 'היצירות של אביבה',
      url: `${O}/`,
      founder: { name: 'Aviva Shmuel' },
      address: { streetAddress: '120/18 Ben Zvi St, Netanya', addressCountry: 'IL' },
    });
  });

  it('has no alternateName without an English shop name, on both pages', () => {
    for (const locale of ['he', 'en'] as const) {
      const { site, store } = parts(
        siteGraph({ origin: O, locale, settings: settings({ shopNameEn: null }) }),
      );
      expect(site).toMatchObject({ name: 'היצירות של אביבה' });
      expect(site).not.toHaveProperty('alternateName');
      expect(store).toMatchObject({ name: 'היצירות של אביבה' });
      expect(store).not.toHaveProperty('alternateName');
    }
  });

  it('leaves out alternateName when it equals the name', () => {
    const { site } = parts(
      siteGraph({
        origin: O,
        locale: 'he',
        settings: settings({ shopNameEn: 'היצירות של אביבה' }),
      }),
    );
    expect(site).not.toHaveProperty('alternateName');
  });

  it('leaves out each property whose value is the seed placeholder', () => {
    const cases: [Partial<Settings>, string][] = [
      [{ businessNameHe: SEED_PLACEHOLDERS.businessNameHe }, 'founder'],
      [{ businessAddressHe: SEED_PLACEHOLDERS.businessAddressHe }, 'address'],
      [{ businessEmail: SEED_PLACEHOLDERS.businessEmail }, 'email'],
      [{ businessPhone: SEED_PLACEHOLDERS.businessPhone }, 'telephone'],
    ];
    for (const [over, key] of cases) {
      const { store } = parts(siteGraph({ origin: O, locale: 'he', settings: settings(over) }));
      expect(store, key).not.toHaveProperty(key);
      const others = ['founder', 'address', 'email', 'telephone'].filter((k) => k !== key);
      for (const other of others) expect(store, other).toHaveProperty(other);
    }
  });

  it('uses the Hebrew address on /en when the English one is the placeholder', () => {
    const { store } = parts(
      siteGraph({
        origin: O,
        locale: 'en',
        settings: settings({ businessAddressEn: SEED_PLACEHOLDERS.businessAddressEn }),
      }),
    );
    expect(store).toMatchObject({ address: { streetAddress: 'בן צבי 120/18, נתניה' } });
  });

  it('has no sameAs without a social link', () => {
    const { store } = parts(siteGraph({ origin: O, locale: 'he', settings: settings() }));
    expect(store).not.toHaveProperty('sameAs');
  });

  it('lists two links in the order Instagram, Facebook, TikTok', () => {
    const { store } = parts(
      siteGraph({
        origin: O,
        locale: 'he',
        settings: settings({
          socialTiktokUrl: 'https://tiktok.com/@aviva',
          socialInstagramUrl: 'https://instagram.com/aviva',
        }),
      }),
    );
    expect(store.sameAs).toEqual(['https://instagram.com/aviva', 'https://tiktok.com/@aviva']);
  });

  it('never carries the business number or tax properties', () => {
    for (const locale of ['he', 'en'] as const) {
      const out = JSON.stringify(
        siteGraph({ origin: O, locale, settings: settings({ businessRegNumber: '123456782' }) }),
      );
      expect(out).not.toContain('123456782');
      expect(out).not.toContain('taxID');
      expect(out).not.toContain('vatID');
      expect(out).not.toContain('legalName');
    }
  });

  it('has no null or empty values anywhere', () => {
    noEmpty(siteGraph({ origin: O, locale: 'he', settings: settings({ shopNameEn: '' }) }));
    noEmpty(
      siteGraph({
        origin: O,
        locale: 'en',
        settings: settings({
          businessNameHe: SEED_PLACEHOLDERS.businessNameHe,
          businessAddressHe: SEED_PLACEHOLDERS.businessAddressHe,
          businessEmail: SEED_PLACEHOLDERS.businessEmail,
          businessPhone: SEED_PLACEHOLDERS.businessPhone,
        }),
      }),
    );
  });
});

describe('breadcrumbList', () => {
  const pageUrl = `${O}/he/product/giraffe`;

  it('builds a three-step trail with absolute items, the last one the page address', () => {
    expect(
      breadcrumbList({
        origin: O,
        pageUrl,
        crumbs: [
          { label: 'דף הבית', href: '/he' },
          { label: 'חיות', href: '/he/category/animals' },
          { label: "ג'ירף" },
        ],
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'דף הבית', item: `${O}/he` },
        { '@type': 'ListItem', position: 2, name: 'חיות', item: `${O}/he/category/animals` },
        { '@type': 'ListItem', position: 3, name: "ג'ירף", item: pageUrl },
      ],
    });
  });

  it('builds a two-step trail', () => {
    const out = breadcrumbList({
      origin: O,
      pageUrl: `${O}/en/contact`,
      crumbs: [{ label: 'Home', href: '/en' }, { label: 'Contact' }],
    }) as { itemListElement: { position: number; name: string; item: string }[] };
    expect(out.itemListElement).toHaveLength(2);
    expect(out.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(out.itemListElement.map((i) => i.item)).toEqual([`${O}/en`, `${O}/en/contact`]);
  });

  it('keeps the names verbatim, also with markup characters', () => {
    const out = breadcrumbList({
      origin: O,
      pageUrl,
      crumbs: [{ label: 'x</script>y' }],
    }) as { itemListElement: { name: string }[] };
    expect(out.itemListElement[0]?.name).toBe('x</script>y');
  });
});
