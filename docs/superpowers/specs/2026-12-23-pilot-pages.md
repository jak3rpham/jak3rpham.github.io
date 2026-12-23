# Pilot pages: one style per page

Decided by Tatsuki on 2026-12-23: a page never mixes styles, and a project page gets the style that fits the product.
Three pilots come first. The other pages keep their old look until the pilots are approved.

| Page | Style | Status |
|---|---|---|
| Homepage | Chung cu (apartment block) | built |
| Keypals | Mat ban (desk) | built |
| Aru Otoko | Noir (comic) | built in its own session, merged |

Proposed for later: Noir for Video and Bong Vespera; Chung cu for Nha Minh and Vitalite; Mat ban for Messtar, terra and IELTS Studio.

## Shared by every page

`components/frame`: the same dark bar, the way back to the project's own window in the building, and a next-project block.
A home window opens into the project page through a cross-document view transition (`door-keypals`, `door-aru`).
The opt-in rule must stay inline in `<head>`: from a stylesheet it ran in only 3 of 20 page changes.

## Keypals inventory

| Element | Decision |
|---|---|
| Press a key, get a cat (12 coats, 3 sounds) | KEEP, now on a coloured desk mat |
| Hero film, keyboard swap, rooms, typing cat, night, launch film | KEEP |
| Pixel cat | RE-MECHANISM: walks along the top edge of the rooms film |
| Four boards in equal columns | RE-MECHANISM: loose prints that can be pushed around |
| Coat picker | RE-MECHANISM: photos lying on the desk |
| Page title | RE-MECHANISM: seven keycaps that press and play |
| Old site bar and case-study chrome | CUT, replaced by the shared frame |

## Aru Otoko inventory

| Element | Decision |
|---|---|
| Film, vertical cut, raw clips, process reel, production canvas, references and credit | KEEP |
| Scroll-driven walk | KEEP, in square bordered panels |
| Shot gallery | RE-MECHANISM: one viewer beside an uneven page of 11 panels; the three unused shots are black and white |
| Edit timeline | RE-MECHANISM: slanted strip, narrower panel means faster playback |
| Eight learnings | KEEP, as two columns of text |
| Three closing reflections | MOVED next to the references, shots and edit they talk about |
| Numbered chapters, eyebrows, two-tone headings, chapter nav | CUT |

11 clips were generated and eight are in the film. Older copy called it "eleven generations"; the page now says both numbers.

## Checks

`scripts/check-lab.mjs @` and `@keypals.html` take screenshots at 1440 and 390. `scripts/check-pilot.mjs` tests the interactions on all three pages, 16 page changes, the bar at 320 to 390 px, and reduced motion.

## Homepage font and image pass

- Signs: Phudu, drawn by Duong Tran from old Vietnamese hand-lettered billboards. Text: Signika. Keypals sign: Pattaya. Compared on the real page with Bungee, Paytone One, Chonburi and Sigmar One.
- Each window takes the ratio of its picture. Awnings sit above the picture and railings below it. The dark overlay lifts fully once a floor is in view.
- Cropped on purpose: Keypals film (empty left side), IELTS Studio and UpHub (empty side margins), terra (long page that pans on hover).
- The reel and film buttons sit under the picture.

## Copy pass

User, 2026-12-23: too much text; keep only what is worth keeping. Approved list, visible words at 1440:

| Page | Before | After |
| --- | --- | --- |
| Aru Otoko | 820 | 282 |
| Homepage | 433 | 370 |
| Keypals | 214 | 165 |

- Added on request: the current role, "Performance Marketing, Home Credit Vietnam", on the roof board and in the about facts. No campaign details, no seniority.
- Aru: eight learnings became three; the other five repeated the shot notes and the edit section.

## Merged

- The three pages now live together on `design-options`.
- The homepage Keypals sign uses Bagel Fat One, the display font of the Keypals page.
- The back arrow is a rotated "↑": Google's latin subsets carry that glyph but not "←", which fell back to Arial.
