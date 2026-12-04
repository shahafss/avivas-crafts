import 'server-only';
import type { Crumb } from '@/components/ui/Breadcrumbs';
import type { Locale } from '@/i18n/routing';
import { pick } from '@/lib/i18n-fallback';
import { icon512 } from '@/lib/brand';
import { SEED_PLACEHOLDERS } from '@/lib/seed-placeholders';
import type { Settings } from '@/server/settings/settings';
import { shopNameFor } from '@/server/settings/shop-name';

// Data for search engines (specs/012-search-visibility/contracts/structured-data.md). Pure
// functions over the settings row the page already loaded: no database call. The business number
// is never read here (FR-010).

const SCHEMA = 'https://schema.org';

/** A value that is filled and not the seed placeholder, else `undefined`. */
function real(value: string | null, placeholder: string): string | undefined {
  return value === null || value.trim() === '' || value === placeholder ? undefined : value;
}

/**
 * The published seller name in the page's language: Hebrew on Hebrew pages; on English pages the
 * English name when filled and not the placeholder, else the Hebrew one. `null` when the Hebrew
 * name is still the placeholder.
 */
export function sellerName(settings: Settings, locale: Locale): string | null {
  const he = real(settings.businessNameHe, SEED_PLACEHOLDERS.businessNameHe);
  if (he === undefined) return null;
  if (locale === 'en') {
    return real(settings.businessNameEn, SEED_PLACEHOLDERS.businessNameEn) ?? he;
  }
  return he;
}

/** The `WebSite` and `OnlineStore` data of the home page, in one `@graph`. */
export function siteGraph(input: {
  origin: string;
  locale: Locale;
  settings: Settings;
}): Record<string, unknown> {
  const { origin, locale, settings } = input;
  const name = shopNameFor(settings, locale).text;
  const otherName = locale === 'en' ? settings.shopNameHe : settings.shopNameEn;
  const alternateName =
    otherName !== null && otherName.trim() !== '' && otherName !== name ? otherName : undefined;

  const home = `${origin}/`;
  const organizationId = `${origin}/#organization`;

  const founderName = sellerName(settings, locale);
  const addressHe = real(settings.businessAddressHe, SEED_PLACEHOLDERS.businessAddressHe);
  const streetAddress =
    addressHe === undefined
      ? undefined
      : (real(
          pick(locale, settings.businessAddressHe, settings.businessAddressEn).text,
          SEED_PLACEHOLDERS.businessAddressEn,
        ) ?? addressHe);
  const email = real(settings.businessEmail, SEED_PLACEHOLDERS.businessEmail);
  const telephone = real(settings.businessPhone, SEED_PLACEHOLDERS.businessPhone);
  const sameAs = [
    settings.socialInstagramUrl,
    settings.socialFacebookUrl,
    settings.socialTiktokUrl,
  ].filter((link): link is string => link !== null && link !== '');

  return {
    '@context': SCHEMA,
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: home,
        name,
        ...(alternateName === undefined ? {} : { alternateName }),
        inLanguage: locale,
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'OnlineStore',
        '@id': organizationId,
        name,
        ...(alternateName === undefined ? {} : { alternateName }),
        url: home,
        logo: `${origin}${icon512()}`,
        ...(founderName === null ? {} : { founder: { '@type': 'Person', name: founderName } }),
        ...(streetAddress === undefined
          ? {}
          : { address: { '@type': 'PostalAddress', streetAddress, addressCountry: 'IL' } }),
        ...(email === undefined ? {} : { email }),
        ...(telephone === undefined ? {} : { telephone }),
        ...(sameAs.length === 0 ? {} : { sameAs }),
      },
    ],
  };
}

/**
 * The trail of a page as `BreadcrumbList`. `crumbs` is the array the page gives to its visible
 * `Breadcrumbs`; a crumb without `href` (the current page) gets `pageUrl`.
 */
export function breadcrumbList(input: {
  origin: string;
  crumbs: Crumb[];
  pageUrl: string;
}): Record<string, unknown> {
  const { origin, crumbs, pageUrl } = input;
  return {
    '@context': SCHEMA,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: crumb.href === undefined ? pageUrl : `${origin}${crumb.href}`,
    })),
  };
}
