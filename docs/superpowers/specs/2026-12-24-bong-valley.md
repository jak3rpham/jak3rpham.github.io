# Bóng Vespera page: into the valley

An enrichment of the noir page. Fonts (Grenze Gotisch, Grenze), colours and facts stay.

## Audit of the live page

| Part | Feeling now | Problem |
|---|---|---|
| Opening | A strong poster | A third of the screen, flat dark around it |
| Five frames | Pictures in a corridor | Small, staggered, large black gaps, nothing moves |
| Logo | Two samples | Alone in empty space |
| Motion tests | The world comes alive | Far from the story it belongs to |
| Other ideas | Two lines of text | Empty |

## Keep

- Every sentence, title, note, picture and clip, both ideas, the site bar, the next project
- Play and Pause on both clips, clips stopping off screen, data saver and reduced motion
- The home window opening into the poster and back (`door-bong`)
- Section addresses `#story`, `#logo`, `#motion`, `#ideas`
- Ink, mist, cream and leaf red

## Change how it works

- Opening: the poster fills the width of the screen, and scrolling walks down it to the traveller. Its own lettering is the title; the `h1` stays for screen readers
- Gate, wanderer and path: one camera. It comes down from the sky, goes through the door, follows the wanderer into the fog and out onto the path. Every step of scroll moves it
- Stone face: full width in the normal page flow, so scrolling moves down the face to the leaf
- After the recognition: full screen, with the fog behind the figures as the place for the names
- Clips: large, inside the forest
- Logo: the tries hang on the wall of the second gate, with a red ring on each wrong letter
- Other ideas: in the storm sky above the gate, on the way out

## Add

- A visitor types a name. It appears in the fog behind the statues, and echoes around the valley when they press the button. Nothing is stored or sent
- Each story picture and the poster open whole
- Two more pairs of tries from the Weave canvas: the tagline by Flux and by GPT Image, and the background with the overlay that was dropped
- Mist and red leaves, cut from the art

## Cut

- Cream frames around the story pictures, the staggered columns, the flat gradient behind the poster

## Pictures

`scripts/bong-layers.py` cuts the layers from the campaign art into `public/images/vng-demo/valley`. No new art was generated. The first gate and the first two demon tries are not in the repo, so the page only tells about them.

Check: `node scripts/check-bong.mjs` against a built site.
