# Pilot pages: one style per page

Decided by Tatsuki on 2026-12-23: a page never mixes styles, and a project page gets the style that fits the product.
Three pilots come first. The other pages keep their old look until the pilots are approved.

| Page | Style | Status |
|---|---|---|
| Homepage | Chung cu (apartment block) | built |
| Keypals | Mat ban (desk) | built |
| Aru Otoko | Noir (comic) | separate session, branch cut from `design-options` |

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

## Checks

`scripts/check-lab.mjs @` and `@keypals.html` take screenshots at 1440 and 390. `scripts/check-pilot.mjs` tests keys, coats, dragging, links, ten page changes and reduced motion.
