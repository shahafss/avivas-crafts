import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

/**
 * The "about the shop" block, the last section of the home page (storefront.md §7.35): a heading,
 * two short paragraphs and a text link to the About page. Holds no text of its own.
 */
export function HomeAbout({
  heading,
  paragraphs,
  linkText,
  href,
}: {
  heading: string;
  paragraphs: string[];
  linkText: string;
  /** Full path including the locale. */
  href: string;
}) {
  return (
    <section data-testid="home-about" aria-labelledby="home-about-title" className="bg-paper">
      <div className="mx-auto w-full max-w-[1240px] px-4 py-14 lg:px-6 lg:py-20">
        <div className="mx-auto grid max-w-[65ch] gap-4">
          <h2
            id="home-about-title"
            className="text-[28px] leading-[1.15] font-bold tracking-[-0.01em] text-balance lg:text-[40px]"
          >
            {heading}
          </h2>
          {paragraphs.map((text, index) => (
            <p key={index} className="text-[17px] leading-[1.75]">
              {text}
            </p>
          ))}
          <div>
            <Link
              href={href}
              data-testid="home-about-link"
              className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-ink underline underline-offset-4"
            >
              {linkText}
              <Icon name="arrow" size={20} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
