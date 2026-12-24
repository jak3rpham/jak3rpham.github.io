// Photographs the opening of every page as its link preview (1200x630).
// Run after a build, with scripts/serve-preview.cjs serving `out`:  node scripts/draw-share-images.mjs [page ...]
import { chromium } from "playwright-core";
import { writeFile, stat } from "node:fs/promises";

const base = process.env.PREVIEW_URL || "http://localhost:4322";
const BAR = 60;
// w: how much of the page's width to show. hide: controls that mean nothing in a picture.
const PAGES = {
  "": { w: 1480, hide: [], css: "nav[aria-label*='loor'],[class*='lift' i]{visibility:hidden!important}", alt: "Tatsuki's portfolio, drawn as a yellow apartment building" },
  keypals: { w: 1200, hide: ["Visit keypals.app"], alt: "Keypals, a 3D cat sitting on seven big keycaps" },
  messtar: { w: 1200, hide: ["Open Messtar", "Drag the sky to turn it"], alt: "Messtar, an astrology app, under an engraved night sky" },
  "nha-minh": { w: 1480, hide: ["Watch the film", "Open the app", "Source code"], alt: "Nhà Mình, a family medicine app, shown as two homes" },
  vitalite: { w: 1200, hide: ["Open the demo"], alt: "Vitalité, an online shop for a Saigon streetwear label" },
  terra: { w: 1000, view: 1200, hide: ["Visit terra-plat.vn"], alt: "A wall of marketing work for terra, an HR and payroll company" },
  "ielts-studio": { w: 1200, hide: ["Open the site", "Source code", "Rub it all out"], css: "main form,main label,main input{display:none!important}", alt: "IELTS Studio, written in pencil on an exam answer sheet" },
  "bong-vespera": { w: 1200, hide: ["See the whole poster"], alt: "Bóng Vespera, a fictional mobile RPG ad campaign" },
  "aru-otoko": { w: 1200, hide: ["Play the film"], alt: "Aru Otoko, an AI music video about a man in the city" },
  video: { w: 1200, hide: [], alt: "Films by Tatsuki, laid out as strips of film" },
};

const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const [name, o] of Object.entries(PAGES)) {
  if (only.length && !only.includes(name || "home")) continue;
  const width = o.view || o.w, height = Math.round((o.w * 630) / 1200);
  const page = await browser.newPage({ viewport: { width, height: (o.view ? Math.round((o.view * 630) / 1200) : height) + BAR }, deviceScaleFactor: 1200 / o.w });
  await page.goto(`${base}/${name}`);
  await page.waitForTimeout(3500);
  const missing = await page.evaluate(({ hide, css }) => {
    if (css) document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
    return hide.filter(t => {
      const hit = [...document.querySelectorAll("main a, main button, main p, main span")].filter(e => e.textContent.trim() === t || e.getAttribute("aria-label") === t);
      hit.forEach(e => { e.style.display = "none"; });
      return !hit.length;
    });
  }, { hide: o.hide, css: o.css });
  if (missing.length) console.log(`${name || "home"}: not found: ${missing.join(", ")}`);
  const dir = name ? `app/${name}` : "app";
  await page.screenshot({ path: `${dir}/opengraph-image.jpg`, type: "jpeg", quality: 86, clip: { x: 0, y: BAR, width: o.w, height } });
  await writeFile(`${dir}/opengraph-image.alt.txt`, o.alt);
  console.log(name || "home", `${Math.round((await stat(`${dir}/opengraph-image.jpg`)).size / 1024)} KB`);
  await page.close();
}
await browser.close();
