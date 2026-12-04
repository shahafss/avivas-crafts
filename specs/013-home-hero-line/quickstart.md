# Quickstart: check the new home hero (013)

## Prerequisites

- Branch `013-home-hero-line` (on top of 012's work), dependencies installed (`pnpm install`).
- For `test:pg`: `DATABASE_URL_TEST` exported (see the project's final-verification notes).

## Automated checks

```bash
pnpm verify
```

Types, lint (no physical utilities), `check:css` (no physical CSS), unit tests (`design-tokens`,
`seo-wording`), audit, and `test:pg` when the database URL is set.

```bash
pnpm build
```

```bash
pnpm exec playwright test tests/e2e/home.spec.ts --project=chromium-desktop
```

```bash
pnpm exec playwright test tests/e2e/home.spec.ts --project=chromium-mobile
```

```bash
pnpm exec playwright test tests/e2e/home.spec.ts --project=webkit-mobile
```

```bash
pnpm exec playwright test tests/e2e/seo.spec.ts --project=chromium-desktop
```

Run one spec file at a time locally (long E2E runs hang on this machine); the full matrix runs
in CI. Expected: all pass; the contrast test attaches the worst value per width and language.

## By eye (owner check at the gate)

Start the dev server (port 3001) and open `/he` and `/en`:

1. Computer (1280 px and wider): the line "בובות ויצירות סרוגות בעבודת יד" / "Handmade crocheted
   dolls and more" and the sage button sit just under the header, at the top left, in both
   languages; no dark band at the bottom of the photo; a soft shadow only right behind the text.
2. Phone (375 px): the line and the button are centred at the bottom of the photo.
3. Tap the button: the "All pieces" page of the same language opens.
4. Press Tab until the button has focus: a white focus ring is visible.
5. 320 px: no sideways scroll; the line may wrap onto two lines and stays centred.
6. Compare with the mockup, option כ: https://claude.ai/artifact/TLa3zvvXvyrDDsrFtJbsGZ
