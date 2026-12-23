// node scripts/check-lab-interactions.mjs [outDir] [reel|reduced]   desk camera, index rows, lightboxes, reduced motion
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/lab";
const only = process.argv[3];
const base = process.env.PREVIEW_URL || "http://localhost:3311";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (route, width, height, extra = {}) => {
  const page = await browser.newPage({ viewport: { width, height }, ...extra });
  page.on("pageerror", e => ok(`${route} ${width} page error: ${e.message}`, false));
  await page.goto(`${base}/lab/${route}`, { waitUntil: "load" });
  await page.addStyleTag({ content: "nextjs-portal{display:none}" });
  return page;
};
const cam = p => p.evaluate(() => document.querySelector("main > div").style.transform);
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });

const desk = async (width, height) => {
  const p = await open("mat-ban", width, height);
  await p.waitForTimeout(2600); await shot(p, `desk-${width}-start`);
  for (const id of ["Growth", "Products", "Films", "About", "Contact"]) {
    await p.getByRole("button", { name: id, exact: true }).click(); await p.waitForTimeout(1500); await shot(p, `desk-${width}-${id}`);
  }
  await p.getByRole("button", { name: "See everything" }).click(); await p.waitForTimeout(1200); await shot(p, `desk-${width}-all`);
  await p.getByRole("button", { name: "Products", exact: true }).click(); await p.waitForTimeout(1200);
  const a = await cam(p);
  await p.mouse.move(width / 2, height / 2); await p.mouse.down(); await p.mouse.move(width / 2 - 90, height / 2 - 40, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(900);
  ok(`desk ${width} drag moves camera and does not navigate`, a !== await cam(p) && p.url().endsWith("/mat-ban"));
  const b = await cam(p); await p.mouse.wheel(0, 200); await p.waitForTimeout(100);
  ok(`desk ${width} wheel pans`, b !== await cam(p));
  await p.getByRole("button", { name: "Products", exact: true }).click(); await p.waitForTimeout(1200);
  await p.locator('a[aria-label*="striped cat"]').click(); await p.waitForTimeout(1100);
  ok(`desk ${width} picking a piece shows its card`, await p.getByRole("link", { name: "Explore Keypals" }).isVisible());
  await shot(p, `desk-${width}-pick`);
  await p.close();
};
const index = async (width, height) => {
  const p = await open("muc-luc", width, height);
  await p.waitForTimeout(1200);
  for (const i of [1, 2, 4, 9, 11]) {
    const row = p.locator(`[data-row="${i}"]`);
    if (width > 800) await row.hover(); else await row.click();
    await p.waitForTimeout(1300); await shot(p, `index-${width}-${i}`);
    ok(`index ${width} row ${i} opens`, await row.getAttribute("aria-expanded") === "true");
  }
  await p.locator('[data-row="3"]').focus(); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(100);
  ok(`index ${width} arrow key`, await p.locator('[data-row="4"]').getAttribute("aria-expanded") === "true");
  await p.close();
};
const lightbox = async route => {
  const p = await open(route, 1440, 900); await p.waitForTimeout(2600);
  const box = p.locator("video[controls]");
  await p.getByRole("button", { name: "Watch the reel" }).first().click({ timeout: 6000 });
  const shown = await box.waitFor({ timeout: 5000 }).then(() => true, () => false);
  await p.keyboard.press("Escape");
  const gone = await box.waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false);
  ok(`${route} reel opens (${shown}) and Escape closes (${gone})`, shown && gone);
  await p.close();
};
const reduced = async route => {
  const c = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const p = await c.newPage(); await p.goto(`${base}/lab/${route}`, { waitUntil: "load" }); await p.waitForTimeout(1500);
  ok(`${route} reduced motion: nothing plays or loops`, await p.evaluate(() => [...document.querySelectorAll("video")].every(v => v.paused) && !document.getAnimations().some(a => a.playState === "running")));
  await c.close();
};
if (!only) await Promise.all([desk(1440, 900), desk(390, 844), index(1440, 900), index(390, 844)]);
for (const r of ["noir", "chung-cu", "mat-ban", "muc-luc"]) { if (!only || only === "reel") await lightbox(r); if (!only || only === "reduced") await reduced(r); }
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }
