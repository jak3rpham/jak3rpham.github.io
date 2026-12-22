# New products: Keypals and Messtar

Design read: a creative builder's portfolio for recruiters and peers. Mode: preserve. The
existing cinematic shell stays, and each new product brings its own world inside it.
Dials: variance 8, motion 6, density 3.

## Inventory contract

Every element that shipped before this change is KEEP.

| Element | Decision |
|---|---|
| Homepage hero, reel, terra, systems, films, about, contact | KEEP |
| Nhà Mình, Vitalité, IELTS Studio, UpHub, Badminton Club | KEEP |
| Badminton Club preview image | RE-MECHANISM: same slot, current app, sample data |
| Homepage rail | RE-MECHANISM: labels appear on hover and focus, so they stop covering content |
| Work menu | RE-MECHANISM: same items plus Vitalité, Keypals and Messtar |
| "Keep exploring" chain | RE-MECHANISM: now passes through every case study once |

## Added

- `/keypals`: cream, colour-block world. Signature: press any key to change the cat's coat and
  play one of the app's own sounds.
- `/messtar`: night and gold world. Signature: a sentence checker that shows why the app
  refuses a claim its facts do not support.
- Homepage features for both, in `#work`.
- OG images for Keypals, Messtar and Vitalité. Sitemap entries for all three.

## Sources for the numbers

- Keypals: product site and repository, 2026-12-22.
- Messtar accuracy: `astronomyJpl.test.ts` re-run on 2026-12-23. 130 comparisons (10 bodies,
  13 instants), largest gap 16.46 arcseconds (Venus).
- Messtar screens use an invented profile, "Minh An". Badminton screens use invented players.
