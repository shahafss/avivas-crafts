import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/shop/JsonLd';
import { StorageTable } from '@/components/shop/StorageTable';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { Markdown } from '@/components/ui/Markdown';
import { Prose } from '@/components/ui/Prose';
import { routing } from '@/i18n/routing';
import { fallbackAttrs } from '@/lib/i18n-fallback';
import { renderMarkdown } from '@/server/content/markdown';
import { getPage } from '@/server/content/pages';
import { getEnv } from '@/server/env';
import { pageMetadata } from '@/server/seo';
import { getSettings } from '@/server/settings/settings';
import { shopNameFor } from '@/server/settings/shop-name';
import { breadcrumbList, sellerName } from '@/server/structured-data';

type Params = Promise<{ locale: string; slug: string }>;

/**
 * The six pages served here, each with the `shop.meta.description.*` message it uses; `contact`
 * has its own route (storefront.md §8.9, §8.10).
 */
const DESCRIPTION_KEYS = {
  about: 'about',
  'shipping-returns': 'shippingReturns',
  terms: 'terms',
  privacy: 'privacy',
  cookies: 'cookies',
  accessibility: 'accessibility',
} as const;

function isPageSlug(slug: string): slug is keyof typeof DESCRIPTION_KEYS {
  return Object.hasOwn(DESCRIPTION_KEYS, slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !isPageSlug(slug)) return {};
  const page = await getPage(slug, locale);
  if (page === null) return {};
  const [settings, meta] = await Promise.all([
    getSettings(),
    getTranslations({ locale, namespace: 'shop.meta' }),
  ]);
  const siteName = shopNameFor(settings, locale).text;
  const description = meta(`description.${DESCRIPTION_KEYS[slug]}`);
  // The About title also names the owner (FR-002); the h1 and the trail keep the page title.
  const seller = slug === 'about' ? sellerName(settings, locale) : null;
  const title = seller === null ? page.title.text : `${page.title.text} · ${seller}`;
  return {
    title,
    ...pageMetadata({ locale, path: `/pages/${slug}`, title, description, siteName }),
  };
}

// A content page (storefront.md §8.9): breadcrumbs, the owner-written title as the only h1 and the
// Markdown text in `Prose`; the Cookie Policy adds the device-storage table after the text.
export default async function ContentPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !isPageSlug(slug)) notFound();
  const page = await getPage(slug, locale);
  if (page === null) notFound();

  const common = await getTranslations({ locale, namespace: 'common' });
  const html = renderMarkdown(page.body.text);
  const origin = getEnv().APP_ORIGIN;
  const crumbs: Crumb[] = [
    { label: common('home'), href: `/${locale}` },
    { label: page.title.text, ...(page.title.fallback ? { lang: 'he' as const } : {}) },
  ];
  return (
    <article className="mx-auto grid max-w-[68ch] gap-5 py-6 lg:py-10">
      <JsonLd
        data={breadcrumbList({ origin, crumbs, pageUrl: `${origin}/${locale}/pages/${slug}` })}
      />
      <Breadcrumbs label={common('breadcrumbs')} items={crumbs} />
      <h1
        {...fallbackAttrs(page.title)}
        className="text-[32px] leading-[1.15] font-bold tracking-[-0.01em] text-balance lg:text-[44px]"
      >
        {page.title.text}
      </h1>
      <Prose>
        <Markdown html={html} {...fallbackAttrs(page.body)} />
      </Prose>
      {slug === 'cookies' ? <StorageTable locale={locale} /> : null}
    </article>
  );
}
