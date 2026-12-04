import { describe, expect, it } from 'vitest';
import en from '@/i18n/messages/en.json';
import he from '@/i18n/messages/he.json';
import { CATEGORY_NAME_MAX } from '@/lib/validation/category';
import { SEED_DEFAULTS } from '@/server/db/seed';
import { fullTitle } from '@/server/seo';

// specs/012 contracts/metadata.md "Wording rules" 1-5 and contracts/home-about.md "Wording rules".
// The fixed texts are in the message files; this file checks their lengths, words and uniqueness.

const LANGS = [
  { code: 'he', messages: he, shop: SEED_DEFAULTS.shopNameHe },
  { code: 'en', messages: en, shop: SEED_DEFAULTS.shopNameEn },
] as const;

const LONG_KEYS = ['home', 'allPieces', 'about', 'contact'] as const;
const SHORT_KEYS = ['privacy', 'terms', 'cookies', 'shippingReturns', 'accessibility'] as const;
const ALL_KEYS = [...LONG_KEYS, ...SHORT_KEYS, 'category'] as const;

const words = (text: string): number => text.trim().split(/\s+/).length;

describe.each(LANGS)('search wording ($code)', ({ code, messages, shop }) => {
  const meta = messages.shop.meta;
  const description = meta.description as Record<(typeof ALL_KEYS)[number], string>;

  it('has a home title of 30-60 characters that starts with the phrase and ends with the shop name', () => {
    const title = fullTitle(meta.homeTitle, shop);
    expect(title.length).toBeGreaterThanOrEqual(30);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title.startsWith(meta.homeTitle)).toBe(true);
    expect(title.endsWith(shop)).toBe(true);
  });

  it.each(LONG_KEYS)('description %s is 120-160 characters', (key) => {
    expect(description[key].length).toBeGreaterThanOrEqual(120);
    expect(description[key].length).toBeLessThanOrEqual(160);
  });

  it.each(SHORT_KEYS)('description %s is 50-160 characters', (key) => {
    expect(description[key].length).toBeGreaterThanOrEqual(50);
    expect(description[key].length).toBeLessThanOrEqual(160);
  });

  it('keeps the category description at 50-160 characters for 1 and 12 character names', () => {
    for (const name of ['א'.repeat(1), 'a'.repeat(1), 'x'.repeat(CATEGORY_NAME_MAX)]) {
      const text = description.category.replace('{category}', name);
      expect(text.length).toBeGreaterThanOrEqual(50);
      expect(text.length).toBeLessThanOrEqual(160);
    }
  });

  it('has the {category} placeholder exactly once', () => {
    expect(description.category.split('{category}')).toHaveLength(2);
  });

  it('gives every page kind its own description, none the layout default', () => {
    const sample = ALL_KEYS.map((key) => description[key].replace('{category}', 'Sample'));
    expect(new Set(sample).size).toBe(sample.length);
    for (const text of sample) expect(text).not.toBe(messages.common.meta.description);
  });

  it('has a non-empty block heading and link', () => {
    expect(messages.shop.home.about.heading.trim()).not.toBe('');
    expect(messages.shop.home.about.link.trim()).not.toBe('');
  });

  it('has 80-120 words in the two block paragraphs', () => {
    const total = words(messages.shop.home.about.p1) + words(messages.shop.home.about.p2);
    expect(total).toBeGreaterThanOrEqual(80);
    expect(total).toBeLessThanOrEqual(120);
  });

  it(`names the required phrases in the block (${code})`, () => {
    const text = `${messages.shop.home.about.p1} ${messages.shop.home.about.p2}`;
    const required =
      code === 'he'
        ? ['בובות סרוגות', 'בובות צמר', 'עבודת יד', 'אביבה שמואל', 'נתניה']
        : ['crocheted dolls', 'yarn dolls', 'handmade', 'Aviva Shmuel', 'Netanya'];
    for (const phrase of required) expect(text, phrase).toContain(phrase);
  });
});

describe('search wording across the languages', () => {
  it('contains the search words in Hebrew (home title + home + about descriptions)', () => {
    const d = he.shop.meta.description;
    const text = `${he.shop.meta.homeTitle} ${d.home} ${d.about}`;
    for (const word of ['בובות', 'סרוגות', 'עבודת יד', 'צמר', 'אביבה שמואל']) {
      expect(text, word).toContain(word);
    }
  });

  it('names the owner in the English home and about descriptions', () => {
    const d = en.shop.meta.description;
    expect(d.home).toContain('Aviva Shmuel');
    expect(d.about).toContain('Aviva Shmuel');
  });

  it('gives the block a different heading and link in each language', () => {
    expect(he.shop.home.about.heading).not.toBe(en.shop.home.about.heading);
    expect(he.shop.home.about.link).not.toBe(en.shop.home.about.link);
  });
});

// The corrected wording approved by the owner on 2026-11-30 and 2026-12-02 (especially for you) (specs/012 plan.md "Proposed wording"):
// dolls are the main thing, other pieces are named too. Pinned exactly so a later edit is deliberate.
const APPROVED = {
  he: {
    homeTitle: 'בובות סרוגות ויצירות צמר בעבודת יד',
    home: 'בובות סרוגות ויצירות צמר נוספות בעבודת יד מאת אביבה שמואל מנתניה: בובות רכות, דובים, ארנבים ועוד. כל יצירה נסרגת במיוחד בשבילכם ונשלחת לכל הארץ.',
    allPieces:
      'כל הבובות, החיות ושאר היצירות הסרוגות של החנות במקום אחד, עם מחירים ולפי קטגוריות. בחרו יצירה, ואני אסרוג אותה ביד במיוחד בשבילכם.',
    about:
      'אני אביבה שמואל מנתניה, סבתא לארבעה נכדים ובת למשפחה של תופרות וסורגות. כאן אני מספרת איך אני יוצרת בובות צמר ויצירות סרוגות אחרות בעבודת יד.',
    contact:
      'רוצים לשאול על בובה סרוגה או על יצירה אחרת, על הזמנה או על משלוח? כתבו לי בטופס, במייל או בטלפון ואענה לכם. כאן תמצאו גם את פרטי העסק והכתובת בנתניה.',
    category:
      '{category}: יצירות סרוגות בעבודת יד מאת אביבה שמואל. כל יצירה נסרגת במיוחד בשבילכם ונשלחת לכל הארץ.',
    intro: 'כל יצירה כאן אני סורגת ביד, במיוחד בשבילכם.',
    shippingText: 'אני מכינה כל הזמנה במיוחד בשבילכם, ואז אפשר לקבל אותה במשלוח או לאסוף.',
    heading: 'בובות סרוגות ויצירות צמר בעבודת יד מאת אביבה שמואל',
    p1: 'נעים להכיר, אני אביבה שמואל, סבתא לארבעה נכדים מנתניה ובת למשפחה של תופרות וסורגות. כאן תמצאו את מה שאני סורגת בעצמי: בעיקר בובות צמר וחיות, דובים, ארנבים, קופים ועוד, ולצדן יצירות סרוגות אחרות. כל יצירה היא עבודת יד, לולאה אחרי לולאה, בסבלנות ועם תשומת לב לפרטים הקטנים.',
    p2: 'כל יצירה אני סורגת במיוחד בשבילכם, ולכל אחת יש אופי משלה. הבובות רכות ונעימות לחיבוק ונסרגו כדי שישחקו בהן, ובובות סרוגות, כמו שאר היצירות, הן גם מתנה מיוחדת ליום הולדת, לחג או סתם כדי לשמח מישהו אהוב. אני שולחת לכל הארץ, ואתם מוזמנים לכתוב לי בכל שאלה.',
  },
  en: {
    homeTitle: 'Handmade crocheted dolls and more',
    home: 'Handmade crocheted dolls and other yarn pieces by Aviva Shmuel from Netanya, Israel: soft dolls, bears, bunnies and more, made especially for you.',
    allPieces:
      "Every crocheted doll, animal and other piece in the shop in one place, with prices and by category. Choose one and I'll crochet it by hand, especially for you.",
    about:
      "I'm Aviva Shmuel from Netanya, a grandmother of four from a family of seamstresses and knitters. Read how I make yarn dolls and other crocheted pieces by hand.",
    contact:
      'A question about a crocheted doll or another piece, an order or delivery? Write to me through the form, by email or by phone. My business details are here too.',
    category:
      '{category}: handmade crocheted pieces by Aviva Shmuel. Each one is crocheted especially for you and shipped across Israel.',
    intro: 'I knit or crochet every piece here by hand, especially for you.',
    shippingText:
      'I make every piece especially for you, then ship it to you or hold it for pickup.',
    heading: 'Handmade crocheted dolls and more by Aviva Shmuel',
    p1: "Nice to meet you. I'm Aviva Shmuel, a grandmother of four from Netanya, Israel, from a family of seamstresses and knitters. Here you'll find what I make myself: mostly crocheted dolls and animals (bears, bunnies, monkeys and more), along with other crocheted pieces. Each one is handmade, stitch by stitch, with patience and attention to small details.",
    p2: "I crochet every piece especially for you, and each has its own character. My yarn dolls are soft, cuddly and made to be played with, and every piece makes a special gift for a birthday, a holiday, or just to make someone you love smile. I ship across Israel, and you're welcome to write to me with any question.",
  },
} as const;

describe.each(['he', 'en'] as const)('approved wording (%s)', (code) => {
  const messages = code === 'he' ? he : en;
  const want = APPROVED[code];

  it('has the approved home title, descriptions and block text', () => {
    const d = messages.shop.meta.description;
    const a = messages.shop.home.about;
    expect(messages.shop.meta.homeTitle).toBe(want.homeTitle);
    expect(d.home).toBe(want.home);
    expect(d.allPieces).toBe(want.allPieces);
    expect(d.about).toBe(want.about);
    expect(d.contact).toBe(want.contact);
    expect(d.category).toBe(want.category);
    expect(messages.shop.catalog.intro).toBe(want.intro);
    expect(messages.shop.product.shippingText).toBe(want.shippingText);
    expect(a.heading).toBe(want.heading);
    expect(a.p1).toBe(want.p1);
    expect(a.p2).toBe(want.p2);
  });
});

// specs/013 spec SC-002, FR-001: the hero line carries the search words and not the shop's name.
describe.each([
  { code: 'he', messages: he, shop: SEED_DEFAULTS.shopNameHe, words: ['בובות', 'סרוגות', 'בעבודת יד'] },
  { code: 'en', messages: en, shop: SEED_DEFAULTS.shopNameEn, words: ['Handmade', 'crocheted', 'dolls'] },
] as const)('home hero line ($code)', ({ messages, shop, words: required }) => {
  const title = messages.shop.home.hero.title;

  it.each(required)('contains %s', (word) => {
    expect(title).toContain(word);
  });

  it("does not contain the shop's name", () => {
    expect(title).not.toContain(shop);
  });
});
