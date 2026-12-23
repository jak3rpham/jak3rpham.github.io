# Every page gets its own world

Approved by Tatsuki on 2026-12-24. His words on the live pages: "trang messtar chưa ổn, trong khi material nó rất là tiềm năng và phong phú", "theme của các trang như ielts, gọi là bàn làm việc hả, nó trống quá, lame quá", "t thích toàn portfolio của t thú vị cơ".

The desk style (`components/desk`, loose objects on a plain surface) is retired. Messtar and IELTS Studio go first. Keypals and terra follow later and keep their current code until then, so do not break `components/desk/Loose.tsx`, `Keypals.*` or `Terra.*`.

Sketches, for direction only: `2026-12-24-sketches/`. Match their richness and scale, then do better. They were made quickly and have overlaps and spacing that are not good enough to ship.

## Messtar: through the sky

Use the app's own artwork, in `E:/Repo/Messtar` (read only): `public/tarot` (78 faces), `public/decor` (40 engraved objects), `assets/images/style/b` (18 larger pieces: moon phases, sun, star map, palaces, clouds, domains).

- Opening: a full-screen engraved night sky with the name large in it. Star rings turn slowly, layers move at different depths.
- The six traditions each get a scene of their own with something to do. Tử Vi has the clouds, crane and palaces. I Ching tosses three coins and builds a hexagram. The lunar calendar changes the moon phase by dragging. Western astrology, numerology and tarot also need their own idea.
- Tarot: all 78 cards fanned across the screen. Clicking draws one, large, with its name.
- Birth date: the visitor enters a date and sees their sun sign, the moon phase that night and their life path number. Calculated in the browser, never stored or sent, and the page says so in a few words. Test it against known dates, including sign boundaries.
- Keep: the sentence checker, the NASA JPL result (130 positions, largest error 16.5 arcseconds), "I directed the artwork for all 78 cards, made with AI", the link to messtar.app, and real app screens.

## IELTS Studio: the page is an exam

- Opening: a huge answer sheet. Pencilled bubbles spell IELTS, and visitors can fill in more.
- Scrolling down is sitting the test: a few short questions of different types, taken from the site's own material, marked in red pen on the paper as soon as they are answered. A score at the end.
- Writing: a full essay page covered in red corrections, in place of the near-empty sheet. The essay is a sample and is labelled as one. Corrections must be right.
- Keep: what the site contains (23 question types, 2 mock tests, 13 grammar lessons, 14 vocabulary topics), that no real exam papers are used, that AI bands are estimates not checked against a real examiner, that comments are in Vietnamese, the stack, both links, and real screenshots.

## Rules for both

- One style per page. No eyebrows, numbered sections, equal card rows or decorative labels.
- Little text, plain wording. No clever lines, no "X, not Y", no needless explaining. No em or en dashes.
- No invented facts or numbers. Every fact on the live page stays true and stays on the page unless the user agrees to cut it.
- Messtar never shows the owner's name, birth data or profile. The stand-in is "Minh An".
- Phone is designed separately, at 390 px, and must be as full and playable as desktop.
- Keyboard and touch both work. Reduced motion gives a still page that still looks complete.
- Animate transform and opacity. Resize artwork to the size it is shown, load what is below the first screen lazily, and reserve space so nothing jumps. The 78 cards need small thumbnails.
- Fonts come from `public/fonts` through the page's `fonts.module.css`. Do not use `next/font/google`.
- Shared parts (`components/frame`, `components/SiteChrome.tsx`, `lib/lab/content.ts`, `app/globals.css`) stay as they are. If one has to change, tell the main session first.
