# Seven project pages, one session each

Approved by Tatsuki on 2026-12-23. The finished pilots are the reference: read `2026-12-23-pilot-pages.md`, then `components/desk`, `components/noir` and `components/lab/chungcu`.

| Page | Style | Component folder | Door id | Port |
|---|---|---|---|---|
| Bóng Vespera | Noir | `components/noir/` | `bong` | 4341 |
| Video | Noir | `components/noir/` | none | 4342 |
| Nhà Mình | Chung cư | `components/chungcu/` | `nhaminh` | 4343 |
| Vitalité | Chung cư | `components/chungcu/` | `vitalite` | 4344 |
| Messtar | Mặt bàn | `components/desk/` | `messtar` | 4345 |
| terra | Mặt bàn | `components/desk/` | `terra` | 4346 |
| IELTS Studio | Mặt bàn | `components/desk/` | `ielts` | 4347 |

## Two rounds

1. **Audit, no edits.** Look at the live page and its source. Return an element inventory (`KEEP / RE-MECHANISM / CUT`) and a copy list (`keep / shorten / cut`, with the exact new wording). Then stop. Tatsuki approves the lists first.
2. **Build**, after the approval is passed on.

## Design rules

- One style per page. The style is a world, not a template: two pages in the same style need their own layout, colours and type, drawn from the product.
- No eyebrows, numbered sections, equal card rows, two-tone headings, labels on top of images, scroll cues, decorative loops, em or en dashes.
- Fonts fit the style and the product. Compare at least three on the real page. Vietnamese text needs the `vietnamese` subset.
- Every image is shown whole and in proportion. Measure natural ratio, cropped part and covered part. A crop needs a reason.
- Few words: keep what the picture cannot say, and say each fact once. No invented facts. Two sources that disagree get flagged.
- One type scale per page, in its CSS module. No comments that defend a visual choice. No sales copy, CV download or seniority claims.
- Text contrast AA, visible focus, reduced motion honoured, no window scroll listeners.

## Writing rules

Tatsuki, 2026-12-23: "văn phong nó phải tự nhiên, tránh cách nói thường của AI, giải thích quá nhiều không cần thiết, vì đây là portfolio nên là sẽ khá là straightforward".

- Say what the thing is and what Tatsuki did, the way a person would say it out loud.
- No poetic or clever headings, "X, not Y" contrasts, groups of three, aphorisms or dramatic fragments.
- Do not explain how something works or why a choice was made unless the reader needs it.
- If the picture or the title already says it, leave the line out.

## Technical rules

- Own files only: the page route, a new `<Page>.tsx` and `<Page>.module.css`, and a new `scripts/check-<page>.mjs`. Old story components stay in place.
- The one shared line to change is `FRAMED` in `components/SiteChrome.tsx`: add the route. Report any other shared change that is needed, such as the homepage sign font, and do not make it.
- `SiteBar`, `SiteEnd` and `door` come from `components/frame/Frame`. `SiteEnd` already knows every page. Put `style={door("<id>")}` on the image that the home window opens into.
- Install with `npm ci`. Never junction `node_modules`.
- Build only with `node scripts/build-queue.mjs`. The machine runs out of memory with two builds at once, so the queue lets one through at a time. Keep to one browser at a time too.
- Preview with `PORT=<port> node scripts/serve-preview.cjs`, and stop it when done.
- Look at the page at 1440 and 390. Run `scripts/check-lab.mjs @<route>` with `PREVIEW_URL`, `npx tsc --noEmit`, `npx eslint` on the new files, `npm test`, and the page's own check script.
- Commit on the session's own branch. Never push, merge or publish.

## Doors

A home window gets its transition name while it is hovered or focused, and again when the page returns to its hash. The homepage waits for `#contact` before the first paint: without that, about 1 return in 30 missed its window.
