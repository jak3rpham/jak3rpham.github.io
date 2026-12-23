// PREVIEW_URL=http://localhost:4346 node scripts/check-terra.mjs [outDir]   terra desk: interactions, image ratios, contrast, narrow widths, door, reduced motion
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const out = process.argv[2] || "artifacts/terra", base = process.env.PREVIEW_URL || "http://localhost:4346";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const fails = [];
const ok = (name, v) => { console.log(v ? "ok  " : "FAIL", name); if (!v) fails.push(name); };
const open = async (opts = {}) => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...opts });
  p.on("pageerror", e => ok(`page error: ${e.message}`, false));
  await p.route(/youtube/, r => r.abort());
  return p;
};
const desk = async () => {
  const p = await open();
  await p.goto(`${base}/terra`, { waitUntil: "load" });
  const names = ["HR outsourcing", "HR System", "HR compliance", "Customer stories"], dialog = p.locator("dialog");
  for (const n of names) {
    await p.getByRole("button", { name: `Read the ${n} page` }).click({ position: { x: 60, y: 60 } });
    ok(`${n} opens at reading size with a live link`, await dialog.isVisible() && (await dialog.locator("img").boundingBox()).width > 900 && (await dialog.getByRole("link").getAttribute("href")).startsWith("https://terra-plat.vn/"));
    if (n === names[0]) await p.screenshot({ path: `${out}/reader.png` });
    await p.keyboard.press("Escape");
    ok(`${n} closes with Escape`, !(await dialog.isVisible()));
  }
  const sheet = p.getByRole("button", { name: "Read the HR System page" });
  await sheet.scrollIntoViewIfNeeded(); const a = await sheet.boundingBox(), y = Math.max(a.y, 80) + 80;
  await p.mouse.move(a.x + 80, y); await p.mouse.down(); await p.mouse.move(a.x + 220, y + 60, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(600);
  const b = await sheet.boundingBox();
  ok(`a printout can be dragged (${Math.round(b.x - a.x)}px) without opening`, b.x - a.x > 120 && !(await dialog.isVisible()));
  const publish = p.getByRole("button", { name: "Publish" }), article = p.locator("#tools [aria-hidden] header").locator("..");
  await publish.scrollIntoViewIfNeeded(); const x0 = (await article.boundingBox()).x;
  await publish.click(); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/publishing.png` });
  await p.waitForTimeout(1100); const x1 = (await article.boundingBox()).x;
  ok(`Publish brings the article out (${Math.round(x1 - x0)}px)`, x1 - x0 > 150 && await p.getByRole("status").textContent() === "Article published");
  await p.getByRole("button", { name: "Reel 6" }).click();
  await p.getByRole("button", { name: "Play reel 6", exact: true }).click();
  ok("the phone plays the chosen reel", (await p.locator('iframe[title="reel 6"]').getAttribute("src")).includes("08Gda8NMtwU"));
  await p.getByRole("button", { name: "Play Labor Report Course" }).click();
  ok("a film loads in place", await p.locator('iframe[title="Labor Report Course"]').count() === 1);
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#terra$/);
  ok("All work returns to the terra window", true);
  await p.close();
};
const shape = async (width, height) => {
  const p = await open({ viewport: { width, height } });
  await p.goto(`${base}/terra`, { waitUntil: "load" });
  const never = [];
  for (const img of await p.locator("main img").all()) {
    await img.scrollIntoViewIfNeeded();
    if (!await img.evaluate(i => new Promise(r => { if (i.complete && i.naturalWidth) return r(true); i.onload = () => r(true); i.onerror = () => r(false); setTimeout(() => r(false), 5000); }))) never.push(await img.getAttribute("src"));
  }
  ok(`${width}px: every image loads once it is in view ${never}`, !never.length);
  const r = await p.evaluate(() => {
    const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const back = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
    const low = [...document.querySelectorAll("main *")].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).filter(e => { const s = getComputedStyle(e); if (s.clipPath !== "none") return false; const a = lum(s.color), b = lum(back(e)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5; }).map(e => e.textContent.slice(0, 30));
    const bent = [...document.querySelectorAll("main img")].filter(i => !i.naturalWidth || Math.abs(i.clientWidth / i.clientHeight / (i.naturalWidth / i.naturalHeight) - 1) > .015).map(i => `${i.src.split("/").pop()} ${(i.clientWidth / i.clientHeight).toFixed(3)} vs ${(i.naturalWidth / i.naturalHeight).toFixed(3)}`);
    const tiny = [...document.querySelectorAll("main button, main a")].filter(b => { const r = b.getBoundingClientRect(); return r.width < 40 || r.height < 40; }).map(b => b.getAttribute("aria-label") || b.textContent);
    return { low, bent, tiny, over: document.documentElement.scrollWidth - innerWidth, words: document.body.innerText.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length };
  });
  ok(`${width}px: images whole ${r.bent}`, !r.bent.length); ok(`${width}px: contrast ${r.low}`, !r.low.length);
  ok(`${width}px: targets ${r.tiny}`, !r.tiny.length); ok(`${width}px: no sideways scroll (${r.over}), ${r.words} words`, r.over <= 0);
  await p.close();
};
const door = async width => {
  const p = await open({ viewport: { width, height: 900 } });
  await p.addInitScript(() => addEventListener("pagereveal", e => { window.door = false; e.viewTransition?.ready.then(() => { const n = document.getAnimations().map(a => a.effect.pseudoElement || ""); window.door = ["old", "new"].every(k => n.includes(`::view-transition-${k}(door-terra)`)); }, () => {}); }));
  await p.goto(`${base}/`, { waitUntil: "load" }); await p.waitForTimeout(300);
  await p.getByRole("link", { name: "Inside the terra work" }).first().click(); await p.waitForURL(/terra$/); await p.waitForTimeout(800);
  const go = await p.evaluate(() => window.door);
  await p.getByRole("link", { name: "All work" }).click(); await p.waitForURL(/#terra$/); await p.waitForTimeout(800);
  ok(`${width}px: door opens ${go} and returns ${await p.evaluate(() => window.door)}`, go && await p.evaluate(() => window.door));
  await p.close();
};
const reduced = async () => {
  const p = await open({ reducedMotion: "reduce" });
  await p.goto(`${base}/terra`, { waitUntil: "load" });
  await p.getByRole("button", { name: "Publish" }).click();
  ok("reduced motion: publishes with nothing moving", await p.evaluate(() => !document.getAnimations().some(a => a.playState === "running") && !document.querySelector("main canvas")));
  await p.close();
};
await Promise.all([desk(), shape(1440, 900), shape(390, 844)]);
await Promise.all([shape(320, 640), shape(1024, 768), reduced()]);
await door(1440); await door(390);
await browser.close();
if (fails.length) { console.log("failed:", fails); process.exit(1); }
