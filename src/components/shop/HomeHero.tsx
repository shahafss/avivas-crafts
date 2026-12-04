import { LinkButton } from '@/components/ui/LinkButton';
import { HomePhoto } from './HomePhoto';

/**
 * The home page's first section (storefront.md 7.28, 013 research D1-D4): the hero photo with a
 * blended dark strip behind the header at the top (no text in it), and one line about what the shop
 * sells (the page's only h1) with a button to the shop. On phones the copy is centred at the bottom;
 * from 640 px it sits top left in both languages. A soft shadow behind the copy (`.hero-copy` in
 * globals.css) replaces the old dark bottom band. It is pulled up under the header by `[data-hero]`.
 */
export function HomeHero({
  title,
  button,
  href,
  alt,
}: {
  /** The line about what the shop sells, in the page language. */
  title: string;
  /** The button's text. */
  button: string;
  /** Where the button goes (the shop page). */
  href: string;
  /** Translated alt text of the hero photo. */
  alt: string;
}) {
  return (
    <section
      data-hero
      data-on-photo
      data-testid="home-hero"
      aria-labelledby="home-hero-title"
      className="relative grid min-h-[clamp(560px,150vw,640px)] grid-rows-[auto_1fr_auto] overflow-clip bg-ink sm:min-h-[clamp(460px,48vw,720px)]"
    >
      <HomePhoto id="hero" alt={alt} priority />
      <div aria-hidden="true" className="scrim-band scrim-band-top row-start-1" />
      <div className="hero-copy row-start-3 self-end" data-testid="home-hero-copy">
        <h1
          id="home-hero-title"
          className="text-[20px] leading-[1.2] font-semibold text-balance text-on-photo sm:text-[34px] [overflow-wrap:anywhere]"
        >
          {title}
        </h1>
        <LinkButton href={href} variant="soft" data-testid="home-hero-button">
          {button}
        </LinkButton>
      </div>
    </section>
  );
}
