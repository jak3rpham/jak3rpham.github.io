// node scripts/check-lab.mjs <route> [outDir]   noir = /lab/noir, @keypals.html = /keypals.html, @ = homepage
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const [route = "noir", out = "artifacts/lab"] = process.argv.slice(2);
const base = process.env.PREVIEW_URL || "http://localhost:3311";
const path = route.startsWith("@") ? route.slice(1) : `lab/${route === "index" ? "" : route}`;
const name = route.replace(/\W/g, "") || "home";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
let failed = false;
await Promise.all([[1440, 900], [390, 844]].map(async ([width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 500 });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  await page.goto(`${base}/${path}`, { waitUntil: "load" });
  await page.addStyleTag({ content: "nextjs-portal{display:none}" });
  await page.waitForTimeout(1500);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < h; y += height - 60) {
    await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}/${name}-${width}-${String(i++).padStart(2, "0")}.png` });
  }
  const r = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
    dash: /[\u2014\u2013]/.test(document.body.innerText),
    h1: document.querySelectorAll("h1").length,
    small: [...new Set([...document.querySelectorAll("main *")].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent.trim().slice(0, 30)))],
  }));
  if (errors.length || r.overflow > 0 || r.broken.length || r.dash || r.h1 !== 1) failed = true;
  console.log(width, "height", h, JSON.stringify(r), errors);
}));
await browser.close();
process.exit(failed ? 1 : 0);
