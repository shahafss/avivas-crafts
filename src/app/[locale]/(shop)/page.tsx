import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { JsonLd } from '@/components/shop/JsonLd';
import { HomeAbout } from '@/components/shop/HomeAbout';
import { HomeHero } from '@/components/shop/HomeHero';
import { HomeRow } from '@/components/shop/HomeRow';
import { PhotoBanner } from '@/components/shop/PhotoBanner';
import { StatementBand } from '@/components/shop/StatementBand';
import { routing } from '@/i18n/routing';
import { getHomeRow } from '@/server/catalog/public-queries';
import { getEnv } from '@/server/env';
import { fullTitle, pageMetadata } from '@/server/seo';
import { getSettings } from '@/server/settings/settings';
import { shopNameFor } from '@/server/settings/shop-name';
import { siteGraph } from '@/server/structured-data';

/**
 * The sections under the row, in the order of the Shopify shop the owner chose (FR-010 as
 * amended, 2026-11-16): the child banner, the peach band, the shelf banner.
 */
const LOWER_SECTIONS = ['bannerChild', 'band', 'bannerShelf'] as const;

const TEST_IDS = { bannerChild: 'home-banner-child', bannerShelf: 'home-banner-shelf' } as const;

// The home title is the search phrase; the layout's template adds the shop name. The preview
// title is the full title, built by the same helper (contracts/metadata.md, row "Home").
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const [settings, t] = await Promise.all([
    getSettings(),
    getTranslations({ locale, namespace: 'shop.meta' }),
  ]);
  const siteName = shopNameFor(settings, locale).text;
  return {
    title: t('homeTitle'),
    ...pageMetadata({
      locale,
      path: '',
      title: fullTitle(t('homeTitle'), siteName),
      description: t('description.home'),
      siteName,
    }),
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [home, settings, row] = await Promise.all([
    getTranslations({ locale, namespace: 'shop.home' }),
    getSettings(),
    getHomeRow(locale),
  ]);
  const shop = `/${locale}/shop`;

  return (
    <div data-full-bleed>
      <JsonLd data={siteGraph({ origin: getEnv().APP_ORIGIN, locale, settings })} />
      <HomeHero
        title={home('hero.title')}
        button={home('hero.button')}
        href={shop}
        alt={home('hero.alt')}
      />
      {row === null ? null : <HomeRow row={row} locale={locale} />}
      {LOWER_SECTIONS.map((section) => {
        switch (section) {
          case 'bannerChild':
            return (
              <PhotoBanner
                key={section}
                id="bannerChild"
                testId={TEST_IDS.bannerChild}
                heading={home('bannerChild.heading')}
                line={home('bannerChild.line')}
                button={home('bannerChild.button')}
                href={shop}
                alt={home('bannerChild.alt')}
              />
            );
          case 'band':
            return (
              <StatementBand
                key={section}
                sentence={home('band.sentence')}
                linkText={home('band.link')}
                href={shop}
              />
            );
          case 'bannerShelf':
            return (
              <PhotoBanner
                key={section}
                id="bannerShelf"
                testId={TEST_IDS.bannerShelf}
                heading={home('bannerShelf.heading')}
                line={home('bannerShelf.line')}
                button={home('bannerShelf.button')}
                href={shop}
                alt={home('bannerShelf.alt')}
              />
            );
        }
      })}
      <HomeAbout
        heading={home('about.heading')}
        paragraphs={[home('about.p1'), home('about.p2')]}
        linkText={home('about.link')}
        href={`/${locale}/pages/about`}
      />
    </div>
  );
}
